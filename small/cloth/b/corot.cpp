// Corotational FEM Cloth (implicit euler, triangles for membrane, hinges for bending)

#include "../setup.h"
#include "../body/body.h"
#include "../render/material.h"
#include "../math/corot.h"
#include "../math/spring.h"
#include "../math/bending.h"
#include <Eigen/Sparse>

// =========================================================================
// props (file-scope, assigned by module on import)
// =========================================================================

namespace props {
inline flecs::entity cg_max_iter;
inline flecs::entity cg_tolerance;
} // namespace props

// =========================================================================
// cg solver state (file-scope, persists across frames)
// =========================================================================

namespace cg {
inline Eigen::SparseMatrix<Real> A;
inline Eigen::VectorXr b, x, x_prev;
inline std::vector<Eigen::Triplet<Real>> triplets;
inline Eigen::ConjugateGradient<Eigen::SparseMatrix<Real>> solver;
inline bool exploded = false;
inline int iterations = 0;
inline Real error = 0;
} // namespace cg

// =========================================================================
// flow (assembly + solve steps, called by orchestrator)
// =========================================================================

namespace flow {

inline void prepare(flecs::iter&) {
    const int dof = sim::model.particle_count * 3;
    if (cg::b.size() != dof) {
        cg::b.resize(dof); cg::x.resize(dof); cg::x_prev.resize(dof);
        cg::A.resize(dof, dof);
        cg::x.setZero(); cg::x_prev.setZero();
    }
    if (cg::x.size() > 0 && (!cg::x.allFinite() || !cg::x_prev.allFinite()))
        cg::exploded = true;
    if (cg::exploded) {
        cg::x.setZero(); cg::x_prev.setZero(); cg::exploded = false;
    }
    cg::b.setZero();
    cg::triplets.clear();
}

inline void assemble_momentum(flecs::iter&) {
    for (int i : sim::model.free_particles)
        cg::b.segment<3>(i * 3) += sim::model.particle_mass[i] * sim::state_0.qd(i);
}

inline void assemble_external_force(flecs::iter& it) {
    const Real dt = it.delta_time();
    for (int i : sim::model.free_particles)
        cg::b.segment<3>(i * 3) += dt * sim::model.particle_mass[i] * sim::gravity;
}

inline void assemble_tri_force(flecs::iter& it) {
    const Real dt = it.delta_time();
    for (int t = 0; t < sim::model.tri_count; t++) {
        const int i0 = sim::model.tri_indices[t * 3];
        const int i1 = sim::model.tri_indices[t * 3 + 1];
        const int i2 = sim::model.tri_indices[t * 3 + 2];

        physics::corot::Eval e;
        physics::corot::eval(sim::state_0.q(i0), sim::state_0.q(i1), sim::state_0.q(i2),
                                 sim::model.tri_poses[t], e);

        Eigen::Vector3r g0, g1, g2;
        physics::corot::grad(e, sim::model.tri_poses[t],
                                 sim::model.tri_mu[t], sim::model.tri_lambda[t],
                                 sim::model.tri_areas[t], g0, g1, g2,
                                 sim::model.tri_thickness[t]);

        if (!(sim::model.particle_flags[i0] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i0 * 3) -= dt * g0;
        if (!(sim::model.particle_flags[i1] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i1 * 3) -= dt * g1;
        if (!(sim::model.particle_flags[i2] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i2 * 3) -= dt * g2;
    }
}

// we can do `assemble_tri_force_and_stiffness` to save some bucks of course
inline void assemble_tri_stiffness(flecs::iter& it) {
    const Real h2 = it.delta_time() * it.delta_time();
    for (int t = 0; t < sim::model.tri_count; t++) {
        const int idx[3] = {
            sim::model.tri_indices[t * 3],
            sim::model.tri_indices[t * 3 + 1],
            sim::model.tri_indices[t * 3 + 2]
        };

        physics::corot::Eval e;
        physics::corot::eval(sim::state_0.q(idx[0]), sim::state_0.q(idx[1]), sim::state_0.q(idx[2]),
                                 sim::model.tri_poses[t], e);

        Eigen::Matrix<Real, 9, 9> K;
        physics::corot::hess(e, sim::model.tri_poses[t],
                                 sim::model.tri_mu[t], sim::model.tri_lambda[t],
                                 sim::model.tri_areas[t], K,
                                 sim::model.tri_thickness[t]);

        for (int a = 0; a < 3; a++) {
            if (sim::model.particle_flags[idx[a]] & physics::PARTICLE_FLAG_PINNED) continue;
            for (int b = 0; b < 3; b++) {
                if (sim::model.particle_flags[idx[b]] & physics::PARTICLE_FLAG_PINNED) continue;
                for (int r = 0; r < 3; r++) {
                    for (int c = 0; c < 3; c++) {
                        const Real val = h2 * K(a * 3 + r, b * 3 + c);
                        if (val != 0)
                            cg::triplets.push_back({idx[a] * 3 + r, idx[b] * 3 + c, val});
                    }
                }
            }
        }
    }
}

inline void assemble_spring_force(flecs::iter& it) {
    const Real dt = it.delta_time();
    for (int s = 0; s < sim::model.spring_count; s++) {
        const int i = sim::model.spring_indices[s * 2];
        const int j = sim::model.spring_indices[s * 2 + 1];

        physics::spring::Eval e;
        if (!physics::spring::eval(sim::state_0.q(i), sim::state_0.q(j),
                                   sim::state_0.qd(i), sim::state_0.qd(j),
                                   sim::model.spring_rest_length[s], e)) continue;

        const auto g = physics::spring::grad(sim::model.spring_stiffness[s],
                                             sim::model.spring_damping[s], e);
        if (!(sim::model.particle_flags[i] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i * 3) -= dt * g;
        if (!(sim::model.particle_flags[j] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(j * 3) += dt * g;
    }
}

inline void assemble_spring_stiffness(flecs::iter& it) {
    const Real h2 = it.delta_time() * it.delta_time();
    for (int s = 0; s < sim::model.spring_count; s++) {
        const int i = sim::model.spring_indices[s * 2];
        const int j = sim::model.spring_indices[s * 2 + 1];

        physics::spring::Eval e;
        if (!physics::spring::eval(sim::state_0.q(i), sim::state_0.q(j),
                                   sim::state_0.qd(i), sim::state_0.qd(j),
                                   sim::model.spring_rest_length[s], e)) continue;

        const Eigen::Matrix3r H = physics::spring::hess(
            sim::model.spring_stiffness[s], sim::model.spring_rest_length[s], e);
        const bool i_free = !(sim::model.particle_flags[i] & physics::PARTICLE_FLAG_PINNED);
        const bool j_free = !(sim::model.particle_flags[j] & physics::PARTICLE_FLAG_PINNED);

        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 3; c++) {
                const Real val = h2 * H(r, c);
                if (i_free) cg::triplets.push_back({i*3+r, i*3+c, val});
                if (j_free) cg::triplets.push_back({j*3+r, j*3+c, val});
                if (i_free && j_free) {
                    cg::triplets.push_back({i*3+r, j*3+c, -val});
                    cg::triplets.push_back({j*3+r, i*3+c, -val});
                }
            }
        }
    }
}

inline void assemble_bending_force(flecs::iter& it) {
    const Real dt = it.delta_time();
    for (int h = 0; h < sim::model.edge_count; h++) {
        const int i0 = sim::model.edge_indices[h * 4];
        const int i1 = sim::model.edge_indices[h * 4 + 1];
        const int i2 = sim::model.edge_indices[h * 4 + 2];
        const int i3 = sim::model.edge_indices[h * 4 + 3];

        physics::bending::Eval e;
        if (!physics::bending::eval(sim::state_0.q(i0), sim::state_0.q(i1),
                                    sim::state_0.q(i2), sim::state_0.q(i3), e)) continue;

        Eigen::Vector3r g0, g1, g2, g3;
        physics::bending::grad(sim::model.edge_bending_stiffness[h],
                               sim::model.edge_rest_angle[h], e, g0, g1, g2, g3);

        if (!(sim::model.particle_flags[i0] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i0 * 3) -= dt * g0;
        if (!(sim::model.particle_flags[i1] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i1 * 3) -= dt * g1;
        if (!(sim::model.particle_flags[i2] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i2 * 3) -= dt * g2;
        if (!(sim::model.particle_flags[i3] & physics::PARTICLE_FLAG_PINNED)) cg::b.segment<3>(i3 * 3) -= dt * g3;
    }
}

inline void assemble_bending_stiffness(flecs::iter& it) {
    const Real h2 = it.delta_time() * it.delta_time();
    for (int h = 0; h < sim::model.edge_count; h++) {
        const int idx[4] = {
            sim::model.edge_indices[h * 4],
            sim::model.edge_indices[h * 4 + 1],
            sim::model.edge_indices[h * 4 + 2],
            sim::model.edge_indices[h * 4 + 3]
        };

        physics::bending::Eval e;
        if (!physics::bending::eval(sim::state_0.q(idx[0]), sim::state_0.q(idx[1]),
                                    sim::state_0.q(idx[2]), sim::state_0.q(idx[3]), e)) continue;

        Eigen::Matrix<Real, 12, 12> H;
        physics::bending::hess(sim::model.edge_bending_stiffness[h],
                               sim::model.edge_rest_angle[h], e, H);

        for (int a = 0; a < 4; a++) {
            if (sim::model.particle_flags[idx[a]] & physics::PARTICLE_FLAG_PINNED) continue;
            for (int b = 0; b < 4; b++) {
                if (sim::model.particle_flags[idx[b]] & physics::PARTICLE_FLAG_PINNED) continue;
                for (int r = 0; r < 3; r++) {
                    for (int c = 0; c < 3; c++) {
                        const Real val = h2 * H(a * 3 + r, b * 3 + c);
                        if (val != 0)
                            cg::triplets.push_back({idx[a] * 3 + r, idx[b] * 3 + c, val});
                    }
                }
            }
        }
    }
}

inline void assemble_inertia(flecs::iter&) {
    for (int i : sim::model.free_particles) {
        const Real mass = sim::model.particle_mass[i];
        for (int d = 0; d < 3; d++)
            cg::triplets.push_back({i * 3 + d, i * 3 + d, mass});
    }
}

inline void solve(flecs::iter&) {
    cg::A.setFromTriplets(cg::triplets.begin(), cg::triplets.end());
    cg::solver.setMaxIterations(props::cg_max_iter.get<int>());
    cg::solver.setTolerance(props::cg_tolerance.get<Real>());
    cg::solver.compute(cg::A);
    cg::x = cg::solver.solveWithGuess(cg::b, cg::x_prev);
    cg::x_prev = cg::x;
    cg::iterations = (int)cg::solver.iterations();
    cg::error = cg::solver.error();
    if (cg::solver.info() != Eigen::Success || !cg::x.allFinite())
        cg::exploded = true;
}

inline void update_velocity(flecs::iter&) {
    if (cg::exploded) return;
    for (int i : sim::model.free_particles)
        sim::state_0.qd(i) = cg::x.segment<3>(i * 3);
}

inline void integrate_position(flecs::iter& it) {
    if (cg::exploded) return;
    const Real dt = it.delta_time();
    for (int i : sim::model.free_particles)
        sim::state_0.q(i) += dt * sim::state_0.qd(i);
}

inline void stats(flecs::iter& it) {
    auto& ui = it.world().ensure<Solver>();
    ui.cg_iterations = cg::iterations;
    ui.cg_error = cg::error;
    ui.exploded = cg::exploded;

    char buf[128];
    snprintf(buf, sizeof(buf), "CG: %d iter, err=%e%s",
             cg::iterations, cg::error,
             cg::exploded ? " FAILED" : "");

    const int frame = state::frame_count.get<int>();
    if (cg::exploded || (frame % 50 == 0)) {
        ui.cg_history.push_back(buf);
        if (ui.cg_history.size() > (size_t)ui.cg_history_max_lines)
            ui.cg_history.pop_front();
    }
    if (cg::exploded) printf("%s\n", buf);
}

} // namespace flow

// =========================================================================
// module: corot implicit euler solver
// =========================================================================

namespace cloth {

struct corot_implicit {
    corot_implicit(flecs::world& ecs) {
        props::cg_max_iter = ecs.entity("Config::Solver::cg_max_iter")
            .set<int>(100).add<Configurable>();
        props::cg_tolerance = ecs.entity("Config::Solver::cg_tolerance")
            .set<Real>(Real(1e-3f)).add<Configurable>();

        flecs::system prepare, assemble_momentum, assemble_external_force;
        flecs::system assemble_tri_force, assemble_tri_stiffness;
        flecs::system assemble_spring_force, assemble_spring_stiffness;
        flecs::system assemble_bending_force, assemble_bending_stiffness;
        flecs::system assemble_inertia;
        flecs::system solve, update_velocity, integrate_position;

        auto solver_parent = ecs.entity("Implicit Euler (corot)");
        ecs.scope(solver_parent, [&] {
            prepare = ecs.system("Prepare").kind(0).run(flow::prepare);
            assemble_momentum = ecs.system("Assemble Momentum").kind(0).run(flow::assemble_momentum);
            assemble_external_force = ecs.system("Assemble External Force").kind(0).run(flow::assemble_external_force);
            assemble_tri_force = ecs.system("Assemble Triangle Force").kind(0).run(flow::assemble_tri_force);
            assemble_tri_stiffness = ecs.system("Assemble Triangle Stiffness").kind(0).run(flow::assemble_tri_stiffness);
            assemble_spring_force = ecs.system("Assemble Spring Force").kind(0).run(flow::assemble_spring_force);
            assemble_spring_stiffness = ecs.system("Assemble Spring Stiffness").kind(0).run(flow::assemble_spring_stiffness);
            assemble_bending_force = ecs.system("Assemble Bending Force").kind(0).run(flow::assemble_bending_force);
            assemble_bending_stiffness = ecs.system("Assemble Bending Stiffness").kind(0).run(flow::assemble_bending_stiffness);
            assemble_inertia = ecs.system("Assemble Inertia").kind(0).run(flow::assemble_inertia);
            solve = ecs.system("Solve").kind(0).run(flow::solve);
            update_velocity = ecs.system("Update Velocity").kind(0).run(flow::update_velocity);
            integrate_position = ecs.system("Integrate Position").kind(0).run(flow::integrate_position);
        });

        ecs.system("Step")
            .kind(sim::Simulate)
            .run([=](flecs::iter&) {
                const Real dt = props::dt.get<Real>();
                sim::gravity = props::gravity.get<vec3r>().map();
                prepare.run(dt);
                assemble_momentum.run(dt);
                assemble_external_force.run(dt);
                assemble_tri_force.run(dt);
                assemble_tri_stiffness.run(dt);
                // assemble_spring_force.run(dt);
                // assemble_spring_stiffness.run(dt);
                assemble_bending_force.run(dt);     // dihedral bending
                assemble_bending_stiffness.run(dt); // dihedral bending
                assemble_inertia.run(dt);
                solve.run(dt);
                update_velocity.run(dt);
                integrate_position.run(dt);
                sim::bridge.scatter(sim::state_0);
            });

        ecs.system("Stats").kind(sim::Simulate).run(flow::stats);
    }
};

} // namespace cloth

// =========================================================================
// main
// =========================================================================

int main() {
    printf("Hi from %s\n", __FILE__);

    flecs::world ecs;

    ecs.import<cloth::particle>();
    ecs.import<cloth::body>();
    ecs.import<cloth::element>();
    ecs.import<cloth::bridge>();
    graphics::init(ecs, {640, 480, "Corotational FEM"});
    ecs.import<cloth::render>();
    ecs.import<cloth::material>();
    ecs.import<cloth::interaction>();
    ecs.import<cloth::corot_implicit>();

    sim::load_scene(ecs, "assets/hinge.flecs");

    ecs.app()
        .enable_rest()
        .enable_stats()
        .run();

    printf("[%s] Simulation has ended.\n", __FILE__);
    return 0;
}

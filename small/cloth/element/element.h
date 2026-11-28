#pragma once

#include "../particle/particle.h"

struct Constraint {};

// relationship: element belongs to a body entity.
// usage: triangle.add(BelongsTo, body_e) or (BelongsTo, body) in .flecs.
// target should have Body tag (not enforced).
// registered with DontFragment -> sparse storage, no archetype per body.
struct BelongsTo {};

struct DistanceConstraint {
    flecs::entity v0;
    flecs::entity v1;
    Real rest_length;
    Real stiffness;
    Real lambda = 0;

    static void meta(flecs::world& ecs) {
        ecs.component<DistanceConstraint>()
            .member(&DistanceConstraint::v0, "v0")
            .member(&DistanceConstraint::v1, "v1")
            .member(&DistanceConstraint::rest_length, "rest_length")
            .member(&DistanceConstraint::stiffness, "stiffness")
            .member(&DistanceConstraint::lambda, "lambda");
    }
};

struct Spring {
    flecs::entity v0;
    flecs::entity v1;
    Real rest_length = 0;
    Real stiffness = 0;
    Real damping = 0;

    static void meta(flecs::world& ecs) {
        ecs.component<Spring>()
            .member(&Spring::v0, "v0")
            .member(&Spring::v1, "v1")
            .member(&Spring::rest_length, "rest_length")
                .range(0.0, 10.0)
            .member(&Spring::stiffness, "stiffness")
                .range(0.0, 200000.0)
            .member(&Spring::damping, "damping")
                .range(0.0, 10.0);
    }
};

struct Triangle {
    flecs::entity v0;
    flecs::entity v1;
    flecs::entity v2;
    Eigen::Matrix2r dm_inv = Eigen::Matrix2r::Zero();
    Real area = 0;
    Real thickness = 1;
    Real mu = 0;
    Real lambda = 0;
    float uv[6] = {0, 0, 0, 0, 0, 0};  // u0,v0, u1,v1, u2,v2 (laid out flat)

    static void meta(flecs::world& ecs) {
        ecs.component<Triangle>()
            .member(&Triangle::v0, "v0")
            .member(&Triangle::v1, "v1")
            .member(&Triangle::v2, "v2")
            .member(&Triangle::thickness, "thickness")
            .member(&Triangle::mu, "mu")
            .member(&Triangle::lambda, "lambda")
            // texture coords as individual members. names avoid collision
            // with v0/v1/v2 entity refs above.
            .member<float>("tu0", 1, offsetof(Triangle, uv) + 0 * sizeof(float))
            .member<float>("tv0", 1, offsetof(Triangle, uv) + 1 * sizeof(float))
            .member<float>("tu1", 1, offsetof(Triangle, uv) + 2 * sizeof(float))
            .member<float>("tv1", 1, offsetof(Triangle, uv) + 3 * sizeof(float))
            .member<float>("tu2", 1, offsetof(Triangle, uv) + 4 * sizeof(float))
            .member<float>("tv2", 1, offsetof(Triangle, uv) + 5 * sizeof(float));
    }
};

struct Hinge {
    flecs::entity v0;  // opposite vertex (triangle 0)
    flecs::entity v1;  // opposite vertex (triangle 1)
    flecs::entity v2;  // shared edge vertex
    flecs::entity v3;  // shared edge vertex
    Real rest_angle = 0;
    Real stiffness = 0;

    static void meta(flecs::world& ecs) {
        ecs.component<Hinge>()
            .member(&Hinge::v0, "v0")
            .member(&Hinge::v1, "v1")
            .member(&Hinge::v2, "v2")
            .member(&Hinge::v3, "v3")
            .member(&Hinge::rest_angle, "rest_angle")
            .member(&Hinge::stiffness, "stiffness");
    }
};

namespace cloth {

struct element {
    element(flecs::world& ecs) {
        ecs.component<Constraint>();
        ecs.component<BelongsTo>().add(flecs::DontFragment);
        DistanceConstraint::meta(ecs);
        Spring::meta(ecs);
        Triangle::meta(ecs);
        Hinge::meta(ecs);

        ecs.observer<Spring>()
            .event(flecs::OnSet)
            .event(flecs::OnAdd)
            .event(flecs::OnRemove)
            .each([](flecs::iter&, size_t, Spring&) { sim::model_dirty = true; });

        ecs.observer<Hinge>()
            .event(flecs::OnSet)
            .event(flecs::OnAdd)
            .event(flecs::OnRemove)
            .each([](flecs::iter&, size_t, Hinge&) { sim::model_dirty = true; });
    }
};

} // namespace cloth

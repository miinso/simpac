#pragma once

#include <flecs.h>

// body identity tags. each cloth/soft-body instance is an entity
// with `Body` plus a topology tag (TriMesh, TetMesh, ...).
// elements (Triangle, Hinge, ...) get tagged via (BelongsTo, body)
// relationship -- see element/element.h.

struct Body {};      // tag: this entity is a deformable body
struct TriMesh {};   // tag: body's elements are triangles (cloth)
struct TetMesh {};   // tag: body's elements are tetrahedra (volumetric)

namespace cloth {

struct body {
    body(flecs::world& ecs) {
        ecs.component<Body>();
        ecs.component<TriMesh>();
        ecs.component<TetMesh>();
    }
};

} // namespace cloth

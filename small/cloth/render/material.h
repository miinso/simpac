#pragma once

#include <flecs.h>
#include <raylib.h>
#include "graphics.h"
#include <Eigen/Core>
#include <string>
#include <unordered_map>

namespace cloth {

// Material is meant to be inherited via IsA from a prefab.
// register with (OnInstantiate, Inherit) so instances see it.
//
// usage in .flecs:
//   LinenMaterial { Prefab, cloth.Material: { albedo_path: "linen.png" } }
//   Cloth1 { Body, TriMesh, (IsA, LinenMaterial) }
//
// the renderer queries body.get<cloth::Material>() which transparently
// resolves through the IsA chain.
//
// (named in cloth:: namespace because raylib already has a global
// `Material` struct.)
struct Material {
    std::string albedo_path;
    unsigned int albedo_tex = 0;             // raylib Texture2D::id, 0 if unloaded
    Eigen::Vector4f tint = {1, 1, 1, 1};

    static void meta(flecs::world& ecs) {
        ecs.component<Material>()
            .member<std::string>("albedo_path")
            .add(flecs::OnInstantiate, flecs::Inherit);
    }
};

namespace texture_cache {

inline std::unordered_map<std::string, Texture2D> cache;
inline Texture2D fallback{};

inline Texture2D get_fallback() {
    if (fallback.id != 0) return fallback;
    Image img = GenImageChecked(8, 8, 1, 1, MAGENTA, BLACK);
    fallback = LoadTextureFromImage(img);
    UnloadImage(img);
    return fallback;
}

inline unsigned int load(const std::string& path) {
    if (path.empty()) return get_fallback().id;
    auto it = cache.find(path);
    if (it != cache.end()) return it->second.id;

    const std::string resolved = graphics::npath(path.c_str());
    Texture2D tex = LoadTexture(resolved.c_str());
    if (tex.id == 0) {
        printf("[Material] failed to load texture: %s (using fallback)\n", resolved.c_str());
        return get_fallback().id;
    }
    cache[path] = tex;
    return tex.id;
}

} // namespace texture_cache

} // namespace cloth

// render mode opt-in tags. add to a Body entity to enable that
// rendering pass for its triangles. multiple tags compose
// (RenderTextured + RenderStrain = textured base + strain overlay).
//
// untagged triangles (no BelongsTo) are handled by the default
// debug pass.
struct RenderTextured {};
struct RenderStrain {};
struct RenderWireframe {};

namespace cloth {

struct material {
    material(flecs::world& ecs) {
        // register std::string as opaque type so flecs scripts can assign
        // string values to Material::albedo_path.
        ecs.component<std::string>().opaque(flecs::String)
            .serialize([](const flecs::serializer* s, const std::string* data) {
                const char* str = data->c_str();
                return s->value(flecs::String, &str);
            })
            .assign_string([](std::string* dst, const char* value) {
                *dst = value ? value : "";
            });

        Material::meta(ecs);
        ecs.component<RenderTextured>();
        ecs.component<RenderStrain>();
        ecs.component<RenderWireframe>();

        // resolve albedo_tex from albedo_path on add/set.
        ecs.observer<Material>()
            .event(flecs::OnAdd)
            .event(flecs::OnSet)
            .each([](flecs::iter&, size_t, Material& m) {
                if (m.albedo_tex == 0 && !m.albedo_path.empty()) {
                    m.albedo_tex = texture_cache::load(m.albedo_path);
                }
            });
    }
};

} // namespace cloth

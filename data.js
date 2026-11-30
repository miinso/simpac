window.BENCHMARK_DATA = {
  "lastUpdate": 1796012398261,
  "repoUrl": "https://github.com/miinso/simpac",
  "entries": {
    "cloth-implicit-euler": [
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "029479bb382947788d509fa8b51b5d2015565811",
          "message": "chore: update readme",
          "timestamp": "2026-03-10T18:45:55+09:00",
          "tree_id": "d39b2e8d0601f56da41a2f66038123b54075e042",
          "url": "https://github.com/miinso/simpac/commit/029479bb382947788d509fa8b51b5d2015565811"
        },
        "date": 1773136362020,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 10.866552591323853,
            "unit": "ms/iter",
            "extra": "iterations: 192\ncpu: 10.86557984375 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 45.601763623826045,
            "unit": "ms/iter",
            "extra": "iterations: 47\ncpu: 45.59689274468084 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 199.76438175548208,
            "unit": "ms/iter",
            "extra": "iterations: 11\ncpu: 199.74796354545452 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "f61719a8a954f611939f164627bab051fa3e9d7e",
          "message": "chore: update changelog (r8-r12)",
          "timestamp": "2026-03-10T19:15:41+09:00",
          "tree_id": "fc5ab180045eed340dd81b62d8a73b7a84d443d2",
          "url": "https://github.com/miinso/simpac/commit/f61719a8a954f611939f164627bab051fa3e9d7e"
        },
        "date": 1773137804175,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 11.006629903903182,
            "unit": "ms/iter",
            "extra": "iterations: 191\ncpu: 11.005418209424084 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 45.31521492816032,
            "unit": "ms/iter",
            "extra": "iterations: 47\ncpu: 45.311452957446825 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 197.0595359802246,
            "unit": "ms/iter",
            "extra": "iterations: 10\ncpu: 197.03825690000016 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "30b79fe2bd777a73d007ee19d1964e28ffb1306b",
          "message": "chore: update changelog",
          "timestamp": "2026-03-10T19:18:22+09:00",
          "tree_id": "fc5ab180045eed340dd81b62d8a73b7a84d443d2",
          "url": "https://github.com/miinso/simpac/commit/30b79fe2bd777a73d007ee19d1964e28ffb1306b"
        },
        "date": 1773137973590,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 11.127261405295513,
            "unit": "ms/iter",
            "extra": "iterations: 188\ncpu: 11.125959021276598 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 47.59084636514837,
            "unit": "ms/iter",
            "extra": "iterations: 44\ncpu: 47.58538695454545 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 198.56536388397217,
            "unit": "ms/iter",
            "extra": "iterations: 10\ncpu: 198.54471670000004 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "fb5d0000935c5f2117a012d5d444e646b0400a02",
          "message": "refactor(cloth): extract shared sim infra into setup.h\n\n~92 lines of duplicated boilerplate (sim:: globals, rebuild/gather/scatter,\ncomponent registration, observers, scene loading) extracted from\nmain_implicit.cpp and main_symplectic.cpp into setup.h. solver files\nnow only contain algorithm-specific code.\n\nalso reorganizes directory structure: components/core.h split into\nparticle.h + constraint.h, physics/ moved to sim/ + math/, systems/render/\nmoved to render/.",
          "timestamp": "2026-04-01T19:04:27+09:00",
          "tree_id": "0db8e4077e802aa58ab356ee28a73ce2fb938a60",
          "url": "https://github.com/miinso/simpac/commit/fb5d0000935c5f2117a012d5d444e646b0400a02"
        },
        "date": 1775037979163,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.697965193767937,
            "unit": "ms/iter",
            "extra": "iterations: 245\ncpu: 8.696758808163265 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 36.373201169465716,
            "unit": "ms/iter",
            "extra": "iterations: 57\ncpu: 36.36778803508771 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 153.77889360700334,
            "unit": "ms/iter",
            "extra": "iterations: 14\ncpu: 153.7554867142857 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "ce2598e1728da3003857916d2598260e4d064dda",
          "message": "feat(cloth): add state buffers",
          "timestamp": "2026-03-31T19:09:39+09:00",
          "tree_id": "a840294afd07faf929b9f162eea8e58f5bb49ce6",
          "url": "https://github.com/miinso/simpac/commit/ce2598e1728da3003857916d2598260e4d064dda"
        },
        "date": 1775037988413,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.43847370147705,
            "unit": "ms/iter",
            "extra": "iterations: 250\ncpu: 8.437708248 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 35.57236719939668,
            "unit": "ms/iter",
            "extra": "iterations: 59\ncpu: 35.56839281355933 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 157.6227774986854,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 157.59828776923067 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "ce2598e1728da3003857916d2598260e4d064dda",
          "message": "feat(cloth): add state buffers",
          "timestamp": "2026-03-31T19:09:39+09:00",
          "tree_id": "a840294afd07faf929b9f162eea8e58f5bb49ce6",
          "url": "https://github.com/miinso/simpac/commit/ce2598e1728da3003857916d2598260e4d064dda"
        },
        "date": 1775098586137,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.395440022464797,
            "unit": "ms/iter",
            "extra": "iterations: 253\ncpu: 8.394836268774705 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 35.030905405680336,
            "unit": "ms/iter",
            "extra": "iterations: 60\ncpu: 35.027739083333344 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 153.94287842970627,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 153.9288237692307 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "de286aab311c62f7e60b04c72b9a7891d7f1b0bf",
          "message": "lab(cloth): add corot energy",
          "timestamp": "2026-04-14T20:19:04+09:00",
          "tree_id": "cc1ded86edcbc1dcfdf3711d07d9819c3eb84d8f",
          "url": "https://github.com/miinso/simpac/commit/de286aab311c62f7e60b04c72b9a7891d7f1b0bf"
        },
        "date": 1776165798403,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.450095176696777,
            "unit": "ms/iter",
            "extra": "iterations: 250\ncpu: 8.449248168 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 35.1106325785319,
            "unit": "ms/iter",
            "extra": "iterations: 60\ncpu: 35.10770206666667 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 155.70335728781563,
            "unit": "ms/iter",
            "extra": "iterations: 14\ncpu: 155.68705142857158 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "e7242b4cc4935e3576669b65c38f95b03f28426d",
          "message": "feat(cloth): add triangle renderer",
          "timestamp": "2026-04-16T18:08:02+09:00",
          "tree_id": "86a232228f3ffaa29ee42ee30abf9274747f92b5",
          "url": "https://github.com/miinso/simpac/commit/e7242b4cc4935e3576669b65c38f95b03f28426d"
        },
        "date": 1776330664845,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.206908767287796,
            "unit": "ms/iter",
            "extra": "iterations: 259\ncpu: 8.206261482625482 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 33.887032539613784,
            "unit": "ms/iter",
            "extra": "iterations: 62\ncpu: 33.88264282258065 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 151.0910987854004,
            "unit": "ms/iter",
            "extra": "iterations: 14\ncpu: 151.0725489285714 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "b3deb1fc5b5ff9a727b69658151a3974b28674d4",
          "message": "feat(cloth): add triangle interaction\n\npick/drag/hover for triangles mirroring particle interaction.",
          "timestamp": "2026-04-16T20:15:22+09:00",
          "tree_id": "ba1944492b385def4911caf9cdbea9ad507328fb",
          "url": "https://github.com/miinso/simpac/commit/b3deb1fc5b5ff9a727b69658151a3974b28674d4"
        },
        "date": 1776338252068,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.5733061073729715,
            "unit": "ms/iter",
            "extra": "iterations: 322\ncpu: 6.57259950931677 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 28.393634378093562,
            "unit": "ms/iter",
            "extra": "iterations: 73\ncpu: 28.3885045890411 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 129.71928715705872,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 129.6992600625 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "058a52be32760010ad4a4eee88ad4f17c343dc46",
          "message": "fix(cloth): emcc expects lvalue ref",
          "timestamp": "2026-04-16T20:31:08+09:00",
          "tree_id": "a368239d49df0d9654aa8c5ba4d78a48ba925bb4",
          "url": "https://github.com/miinso/simpac/commit/058a52be32760010ad4a4eee88ad4f17c343dc46"
        },
        "date": 1776339134441,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.248272396269298,
            "unit": "ms/iter",
            "extra": "iterations: 252\ncpu: 8.246992603174602 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 34.4053122305101,
            "unit": "ms/iter",
            "extra": "iterations: 62\ncpu: 34.400185596774186 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 155.00221933637346,
            "unit": "ms/iter",
            "extra": "iterations: 14\ncpu: 154.98753635714291 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "34a38b71416f16c733d4e5d701debbe2085a50e7",
          "message": "fix(cloth): cache triangle rest pose on first build",
          "timestamp": "2026-04-30T19:03:32+09:00",
          "tree_id": "ab72df1de68e05f9d390827d104a127e73d61268",
          "url": "https://github.com/miinso/simpac/commit/34a38b71416f16c733d4e5d701debbe2085a50e7"
        },
        "date": 1777544743570,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.483219906628369,
            "unit": "ms/iter",
            "extra": "iterations: 251\ncpu: 8.482331378486055 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 36.015752951304115,
            "unit": "ms/iter",
            "extra": "iterations: 60\ncpu: 36.01033873333335 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 157.41572013268103,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 157.40098407692324 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "eaf2c37e3f542cb45f6ac8efbf7dc1ce5e31cfbf",
          "message": "fix(cloth): gate solvers on particle_flags not inv_mass",
          "timestamp": "2026-05-01T20:33:10+09:00",
          "tree_id": "9bb1f6ccb3e54ce8d6223f6028161ff22a61ca87",
          "url": "https://github.com/miinso/simpac/commit/eaf2c37e3f542cb45f6ac8efbf7dc1ce5e31cfbf"
        },
        "date": 1777635346311,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.519776405826692,
            "unit": "ms/iter",
            "extra": "iterations: 248\ncpu: 8.518623338709677 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 37.3437191758837,
            "unit": "ms/iter",
            "extra": "iterations: 56\ncpu: 37.33773987500001 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 158.37458463815543,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 158.3543263846155 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "79822027b72def39f09d798793539a9cc268c3ea",
          "message": "fix(cloth): gate solvers on particle_flags not inv_mass",
          "timestamp": "2026-05-01T06:39:06-05:00",
          "tree_id": "9bb1f6ccb3e54ce8d6223f6028161ff22a61ca87",
          "url": "https://github.com/miinso/simpac/commit/79822027b72def39f09d798793539a9cc268c3ea"
        },
        "date": 1777635643360,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.416428623429264,
            "unit": "ms/iter",
            "extra": "iterations: 249\ncpu: 8.415522510040162 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 36.628569586802335,
            "unit": "ms/iter",
            "extra": "iterations: 59\ncpu: 36.61133066101695 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 157.03553419846756,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 157.01480607692318 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "429f99dad03794ccee556414636387756625621b",
          "message": "deps(raylib): bump to v6.0",
          "timestamp": "2026-05-01T21:25:10+09:00",
          "tree_id": "29f24a4819ba08ddf18590baafae1b859dbfdedf",
          "url": "https://github.com/miinso/simpac/commit/429f99dad03794ccee556414636387756625621b"
        },
        "date": 1777638584103,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.487378120422363,
            "unit": "ms/iter",
            "extra": "iterations: 250\ncpu: 8.486519095999999 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 35.48921346664429,
            "unit": "ms/iter",
            "extra": "iterations: 60\ncpu: 35.48514133333334 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 157.20497644864597,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 157.18537115384626 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "beb949d796c219f17b908679d1170824779b3d52",
          "message": "refactor(cloth): module-wrap solvers and bench",
          "timestamp": "2026-05-13T18:10:23+09:00",
          "tree_id": "0e880e10c8b069fdb8566b97a1bd73cf61cc711a",
          "url": "https://github.com/miinso/simpac/commit/beb949d796c219f17b908679d1170824779b3d52"
        },
        "date": 1778664288686,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 10.041563016063762,
            "unit": "ms/iter",
            "extra": "iterations: 212\ncpu: 10.04065125471698 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 43.167221302888834,
            "unit": "ms/iter",
            "extra": "iterations: 49\ncpu: 43.16250742857142 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 183.72994661331177,
            "unit": "ms/iter",
            "extra": "iterations: 12\ncpu: 183.71504533333336 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "ae5d1c268e921bc0781c9b21eeaa9b075f391893",
          "message": "refactor(cloth): module-wrap solvers and bench",
          "timestamp": "2026-05-13T04:33:32-05:00",
          "tree_id": "0e880e10c8b069fdb8566b97a1bd73cf61cc711a",
          "url": "https://github.com/miinso/simpac/commit/ae5d1c268e921bc0781c9b21eeaa9b075f391893"
        },
        "date": 1778664949532,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.834887747984052,
            "unit": "ms/iter",
            "extra": "iterations: 239\ncpu: 8.833682623430962 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 37.67952748707363,
            "unit": "ms/iter",
            "extra": "iterations: 56\ncpu: 37.67447194642856 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 165.55001185490534,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 165.53293592307688 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "47e1767f9d1e6b5b1909c8239caa2c1113019a86",
          "message": "refactor(cloth): remove Scatter system from bridge",
          "timestamp": "2026-05-13T21:52:55+09:00",
          "tree_id": "5a94df77d73f0c8d1d491adfd829bd63119c753e",
          "url": "https://github.com/miinso/simpac/commit/47e1767f9d1e6b5b1909c8239caa2c1113019a86"
        },
        "date": 1778677034198,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 0,
            "unit": "ms/iter",
            "extra": "iterations: 0\ncpu: 0 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 0,
            "unit": "ms/iter",
            "extra": "iterations: 0\ncpu: 0 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 0,
            "unit": "ms/iter",
            "extra": "iterations: 0\ncpu: 0 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "f03b44d24f3a4ccf0fe7afc2b7c5be9f81593414",
          "message": "fix(cloth): formatting and naming consistency",
          "timestamp": "2026-05-13T22:02:21+09:00",
          "tree_id": "56dfc18f230f44d30c8f7cb409eb2fad520b1e83",
          "url": "https://github.com/miinso/simpac/commit/f03b44d24f3a4ccf0fe7afc2b7c5be9f81593414"
        },
        "date": 1778679010548,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.838613657480657,
            "unit": "ms/iter",
            "extra": "iterations: 233\ncpu: 8.837924163090129 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 37.24640712403414,
            "unit": "ms/iter",
            "extra": "iterations: 57\ncpu: 37.24328671929827 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 162.68834700951209,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 162.67436823076926 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "5af445b31c6b503c46ca028613d390d50b1c0e6f",
          "message": "fix(cloth): formatting and naming consistency",
          "timestamp": "2026-05-13T08:35:39-05:00",
          "tree_id": "56dfc18f230f44d30c8f7cb409eb2fad520b1e83",
          "url": "https://github.com/miinso/simpac/commit/5af445b31c6b503c46ca028613d390d50b1c0e6f"
        },
        "date": 1778679438773,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.81364766289206,
            "unit": "ms/iter",
            "extra": "iterations: 238\ncpu: 8.81243868907563 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 37.25772154958624,
            "unit": "ms/iter",
            "extra": "iterations: 57\ncpu: 37.25440189473685 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 163.96414316617526,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 163.95218861538447 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "1944ab62edf198fab7c08001dfb425d91654629b",
          "message": "refactor(cloth): rename script variable names",
          "timestamp": "2026-05-14T22:39:40+09:00",
          "tree_id": "1eb25e8419e2f0b635bdf2efc68a287184a2baa0",
          "url": "https://github.com/miinso/simpac/commit/1944ab62edf198fab7c08001dfb425d91654629b"
        },
        "date": 1778766274382,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 8.867805472976492,
            "unit": "ms/iter",
            "extra": "iterations: 239\ncpu: 8.86675570292887 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 36.73223445290014,
            "unit": "ms/iter",
            "extra": "iterations: 57\ncpu: 36.728499508771925 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 159.30482057424692,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 159.2887136153846 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "c09bf9d1b60a841f7d0f386fd0049db93eb0d678",
          "message": "chore: update compile commands",
          "timestamp": "2026-05-14T22:46:02+09:00",
          "tree_id": "eb25d08912370fe87e9d16fbefc20c8eae803b29",
          "url": "https://github.com/miinso/simpac/commit/c09bf9d1b60a841f7d0f386fd0049db93eb0d678"
        },
        "date": 1778766454446,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 9.269497152102195,
            "unit": "ms/iter",
            "extra": "iterations: 236\ncpu: 9.268466605932204 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 40.14208683600793,
            "unit": "ms/iter",
            "extra": "iterations: 52\ncpu: 40.13755644230767 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 175.3118634223938,
            "unit": "ms/iter",
            "extra": "iterations: 12\ncpu: 175.29244866666656 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "5d7a99073b4dafa5847697e52006d5a82d700666",
          "message": "chore: update compile commands",
          "timestamp": "2026-05-14T09:11:05-05:00",
          "tree_id": "eb25d08912370fe87e9d16fbefc20c8eae803b29",
          "url": "https://github.com/miinso/simpac/commit/5d7a99073b4dafa5847697e52006d5a82d700666"
        },
        "date": 1778767937174,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 9.238477463417865,
            "unit": "ms/iter",
            "extra": "iterations: 235\ncpu: 9.237848578723407 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 40.00933665149617,
            "unit": "ms/iter",
            "extra": "iterations: 53\ncpu: 40.006913056603764 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 175.02212524414062,
            "unit": "ms/iter",
            "extra": "iterations: 12\ncpu: 175.00842808333343 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "245cbb6c9e315d3eb1d319a7d690f2d596607606",
          "message": "docs(cloth): add todo for analytic bending hessian",
          "timestamp": "2026-05-15T20:00:30+09:00",
          "tree_id": "367dfd505e2006297773682bfa2e629f110b977c",
          "url": "https://github.com/miinso/simpac/commit/245cbb6c9e315d3eb1d319a7d690f2d596607606"
        },
        "date": 1778842961241,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 9.157387347056948,
            "unit": "ms/iter",
            "extra": "iterations: 232\ncpu: 9.156012137931036 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 37.90759188788278,
            "unit": "ms/iter",
            "extra": "iterations: 56\ncpu: 37.90463160714285 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 163.95189211918756,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 163.934691153846 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "c4c6f6fb384863d13dd023ec927f5c82290cf55d",
          "message": "chore: corot scene tuning, template init, raylib web lib name\n\nraylib.BUILD libraylib.web.a change is not verified with a wasm build yet.",
          "timestamp": "2026-11-28T19:07:09+09:00",
          "tree_id": "631e042caf8aef6281d6c9a1c37272a434edd2c4",
          "url": "https://github.com/miinso/simpac/commit/c4c6f6fb384863d13dd023ec927f5c82290cf55d"
        },
        "date": 1795860714371,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.386032621065776,
            "unit": "ms/iter",
            "extra": "iterations: 480\ncpu: 4.38577011875 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 20.71578362408806,
            "unit": "ms/iter",
            "extra": "iterations: 102\ncpu: 20.713984784313723 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 96.50736505335027,
            "unit": "ms/iter",
            "extra": "iterations: 22\ncpu: 96.50098999999992 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "d612acce4b774aac9dc7e18083f3dcfd1caa708c",
          "message": "chore: corot scene tuning, template init, raylib web lib name\n\nraylib.BUILD libraylib.web.a change is not verified with a wasm build yet.",
          "timestamp": "2026-11-28T19:17:03+09:00",
          "tree_id": "631e042caf8aef6281d6c9a1c37272a434edd2c4",
          "url": "https://github.com/miinso/simpac/commit/d612acce4b774aac9dc7e18083f3dcfd1caa708c"
        },
        "date": 1795861338158,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.566505134105682,
            "unit": "ms/iter",
            "extra": "iterations: 320\ncpu: 6.566030409375001 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 28.402550800426585,
            "unit": "ms/iter",
            "extra": "iterations: 74\ncpu: 28.386252364864866 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 128.25429439544678,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 128.24000706250004 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "f403edb4c3e44c344447899a271d251a5cb80de9",
          "message": "chore: corot scene tuning, template init, raylib web lib name\n\nraylib.BUILD libraylib.web.a change is not verified with a wasm build yet.",
          "timestamp": "2026-11-28T19:26:06+09:00",
          "tree_id": "631e042caf8aef6281d6c9a1c37272a434edd2c4",
          "url": "https://github.com/miinso/simpac/commit/f403edb4c3e44c344447899a271d251a5cb80de9"
        },
        "date": 1795861648620,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 3.7747948898552615,
            "unit": "ms/iter",
            "extra": "iterations: 579\ncpu: 3.774162519861831 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 20.16248089252132,
            "unit": "ms/iter",
            "extra": "iterations: 101\ncpu: 20.159985019801987 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 89.7562305132548,
            "unit": "ms/iter",
            "extra": "iterations: 24\ncpu: 89.73624974999997 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "693a27507a6ec6bc9efff1c135011302853daa12",
          "message": "build: bazel 8.4.0 -> 9.3.3",
          "timestamp": "2026-11-28T21:26:59+09:00",
          "tree_id": "5768d8bc6d9b78c9288863134f7e1af0f7049c5b",
          "url": "https://github.com/miinso/simpac/commit/693a27507a6ec6bc9efff1c135011302853daa12"
        },
        "date": 1795874741696,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.752573792190797,
            "unit": "ms/iter",
            "extra": "iterations: 311\ncpu: 6.7519224533762054 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 29.754927460576447,
            "unit": "ms/iter",
            "extra": "iterations: 71\ncpu: 29.752064211267598 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 133.8946670293808,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 133.8880847499999 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "208e445eafaa3fe3bc0d0c4d1d72133c05e15a03",
          "message": "chore: bump deps (#7)\n\nbazel 8.4.0 -> 9.3.3\nemsdk 4.0.17 -> 7.0.1\nrules_cc 0.1.2 -> 0.2.28\nrules_cuda 0.2.5 -> 0.4.0\nrules_foreign_cc 0.14.0 -> 0.17.0\nrules_shell 0.4.1 -> 0.10.0\nrules_pkg 1.1.0 -> 1.3.0\nrules_python (new) 1.9.0\napple_support 1.22.0 -> 2.12.0\nplatforms 1.0.0 -> 1.1.0\ngoogletest 1.15.2 -> 1.18.0.bcr.1\ngoogle_benchmark 1.9.4 -> 1.10.0\nonetbb 2022.1.0 -> 2023.2.0\nosqp 1.0.0.bcr.1 -> 1.0.0.bcr.3\ncpuinfo 20250925 -> 20260312",
          "timestamp": "2026-11-28T14:06:27Z",
          "tree_id": "5768d8bc6d9b78c9288863134f7e1af0f7049c5b",
          "url": "https://github.com/miinso/simpac/commit/208e445eafaa3fe3bc0d0c4d1d72133c05e15a03"
        },
        "date": 1795874910709,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.3828654441104575,
            "unit": "ms/iter",
            "extra": "iterations: 471\ncpu: 4.381152651804671 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 18.14488060454018,
            "unit": "ms/iter",
            "extra": "iterations: 117\ncpu: 18.14427577777778 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 87.07099159558614,
            "unit": "ms/iter",
            "extra": "iterations: 24\ncpu: 87.06751320833331 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "656df69c81764de413d05994239df68b8f1919a3",
          "message": "chore: add commit-msg hook\n\nLong titles get cut mid-word on GitHub, so enforce the format Linus\nasks for: a one-line title of at most 50 chars, a blank second line,\nand a body wrapped at about 74 columns. Indented lines are treated as\nquoted output and are left alone.\n\nEnable once per clone:\n\n    git config core.hooksPath .githooks",
          "timestamp": "2026-11-28T23:14:37+09:00",
          "tree_id": "06480bb6e63aafd52abfc0f8e4daef652dd2261a",
          "url": "https://github.com/miinso/simpac/commit/656df69c81764de413d05994239df68b8f1919a3"
        },
        "date": 1795875425789,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 5.002385930040953,
            "unit": "ms/iter",
            "extra": "iterations: 421\ncpu: 5.00216600712589 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 24.196555105487953,
            "unit": "ms/iter",
            "extra": "iterations: 89\ncpu: 24.194952831460668 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 115.6713432735867,
            "unit": "ms/iter",
            "extra": "iterations: 18\ncpu: 115.66450811111106 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "554a93f2c6d2429594cdc92c23f5e64a6d5d2d4b",
          "message": "chore: add commit-msg hook\n\nLong titles get cut on GitHub. Cap the title at 50 chars and body\nlines at 74.\n\n    git config core.hooksPath .githooks",
          "timestamp": "2026-11-28T23:22:04+09:00",
          "tree_id": "4a3434b6b49dcfea4cd1bbc26e83f73e445b87fb",
          "url": "https://github.com/miinso/simpac/commit/554a93f2c6d2429594cdc92c23f5e64a6d5d2d4b"
        },
        "date": 1795875842468,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.484635773704563,
            "unit": "ms/iter",
            "extra": "iterations: 458\ncpu: 4.484506388646288 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 21.308955458021657,
            "unit": "ms/iter",
            "extra": "iterations: 97\ncpu: 21.307967979381434 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 104.01614904403687,
            "unit": "ms/iter",
            "extra": "iterations: 20\ncpu: 104.01161820000002 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0b90ca63e246bf257ab17e144437def40848432e",
          "message": "chore: add commit-msg hook (#8)\n\nLong titles get cut on GitHub. Cap the title at 50 chars and body\nlines at 74.\n\n    git config core.hooksPath .githooks",
          "timestamp": "2026-11-28T14:24:10Z",
          "tree_id": "4a3434b6b49dcfea4cd1bbc26e83f73e445b87fb",
          "url": "https://github.com/miinso/simpac/commit/0b90ca63e246bf257ab17e144437def40848432e"
        },
        "date": 1795875917689,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.237150319033159,
            "unit": "ms/iter",
            "extra": "iterations: 331\ncpu: 6.236873987915407 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 33.480743261484,
            "unit": "ms/iter",
            "extra": "iterations: 65\ncpu: 33.47910944615385 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 150.42359488351005,
            "unit": "ms/iter",
            "extra": "iterations: 14\ncpu: 150.41576550000005 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "c02aab1a88802df7a8be9c31bc20f6364d42b6ca",
          "message": "chore: bump flecs 4.1.5 -> 4.2.0\n\nPort code and scene scripts to the 4.2 breaking changes:\nhttps://github.com/SanderMertens/flecs/releases/tag/v4.2.0",
          "timestamp": "2026-11-29T14:43:11+09:00",
          "tree_id": "1fea3a6d83a68c6f5349adaa5ed70a044b547d78",
          "url": "https://github.com/miinso/simpac/commit/c02aab1a88802df7a8be9c31bc20f6364d42b6ca"
        },
        "date": 1795931146599,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.695416026645237,
            "unit": "ms/iter",
            "extra": "iterations: 450\ncpu: 4.6949693466666655 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 23.904712012644563,
            "unit": "ms/iter",
            "extra": "iterations: 89\ncpu: 23.900053134831463 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 104.55523729324341,
            "unit": "ms/iter",
            "extra": "iterations: 20\ncpu: 104.55051835000003 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "80740bd7f4fba5799977dc858e5f7dabd9d5791e",
          "message": "chore: bump flecs 4.1.5 -> 4.2.0 (#9)\n\nPort code and scene scripts to the 4.2 breaking changes:\nhttps://github.com/SanderMertens/flecs/releases/tag/v4.2.0",
          "timestamp": "2026-11-29T05:46:06Z",
          "tree_id": "1fea3a6d83a68c6f5349adaa5ed70a044b547d78",
          "url": "https://github.com/miinso/simpac/commit/80740bd7f4fba5799977dc858e5f7dabd9d5791e"
        },
        "date": 1795931295144,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.396290016754057,
            "unit": "ms/iter",
            "extra": "iterations: 329\ncpu: 6.395937893617021 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 28.08086181941785,
            "unit": "ms/iter",
            "extra": "iterations: 76\ncpu: 28.078082855263155 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 129.00081276893616,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 128.99285012499996 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "5f175fcad5a98a6e06cfb2a268ab72e5833e3706",
          "message": "chore: bump raylib 6.0 -> 6.2\n\nPrebuilt archives go to 6.2 and raylib-latest to master e045e8f:\nhttps://github.com/raysan5/raylib/releases/tag/6.2",
          "timestamp": "2026-11-29T14:53:33+09:00",
          "tree_id": "96bb6c5b9f9058e7f24950b2c51fa2853c1270c4",
          "url": "https://github.com/miinso/simpac/commit/5f175fcad5a98a6e06cfb2a268ab72e5833e3706"
        },
        "date": 1795934007863,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.251565738600128,
            "unit": "ms/iter",
            "extra": "iterations: 490\ncpu: 4.250799522448979 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 25.35101229494268,
            "unit": "ms/iter",
            "extra": "iterations: 88\ncpu: 25.349018965909092 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 138.9614741007487,
            "unit": "ms/iter",
            "extra": "iterations: 15\ncpu: 138.94551720000007 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f892d063922d405bbb7f4250f870f11adbc5cc27",
          "message": "chore: bump raylib 6.0 -> 6.2 (#10)\n\nPrebuilt archives go to 6.2 and raylib-latest to master e045e8f:\nhttps://github.com/raysan5/raylib/releases/tag/6.2",
          "timestamp": "2026-11-29T06:33:42Z",
          "tree_id": "96bb6c5b9f9058e7f24950b2c51fa2853c1270c4",
          "url": "https://github.com/miinso/simpac/commit/f892d063922d405bbb7f4250f870f11adbc5cc27"
        },
        "date": 1795934149391,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.455648896152987,
            "unit": "ms/iter",
            "extra": "iterations: 326\ncpu: 6.455250236196317 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 28.19485346476237,
            "unit": "ms/iter",
            "extra": "iterations: 75\ncpu: 28.190793413333328 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 125.88126957416534,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 125.87170874999987 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "d498626cc3e7a9852ea56c6210edc10cee6e507b",
          "message": "chore: bump glfw 3.4 -> 3.5.1\n\nFollow the source renames in the build file:\nhttps://github.com/glfw/glfw/releases/tag/3.5.1",
          "timestamp": "2026-11-29T15:50:53+09:00",
          "tree_id": "a04a7b1a061d5aeea0a97bb3ebed3be5e000b2dd",
          "url": "https://github.com/miinso/simpac/commit/d498626cc3e7a9852ea56c6210edc10cee6e507b"
        },
        "date": 1795935360041,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.6892011477924385,
            "unit": "ms/iter",
            "extra": "iterations: 313\ncpu: 6.688669744408947 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 30.570054399794426,
            "unit": "ms/iter",
            "extra": "iterations: 69\ncpu: 30.56716407246377 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 134.45060069744403,
            "unit": "ms/iter",
            "extra": "iterations: 13\ncpu: 134.43650653846157 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4eac0085261192e4bddcb6dc8909b70e366f20bc",
          "message": "chore: bump glfw 3.4 -> 3.5.1 (#11)\n\nFollow the source renames in the build file:\nhttps://github.com/glfw/glfw/releases/tag/3.5.1",
          "timestamp": "2026-11-29T06:56:15Z",
          "tree_id": "a04a7b1a061d5aeea0a97bb3ebed3be5e000b2dd",
          "url": "https://github.com/miinso/simpac/commit/4eac0085261192e4bddcb6dc8909b70e366f20bc"
        },
        "date": 1795935483535,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.401623894528645,
            "unit": "ms/iter",
            "extra": "iterations: 328\ncpu: 6.401241045731705 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 27.94963836669922,
            "unit": "ms/iter",
            "extra": "iterations: 75\ncpu: 27.94698010666667 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 127.13249524434407,
            "unit": "ms/iter",
            "extra": "iterations: 15\ncpu: 127.11683946666668 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "fad575fb29a03a1f0d0df7d579cc2aad4bc8c5d9",
          "message": "test: browser tests for wasm apps, main and worker\n\nRun wasm apps in headless chrome on the main thread and behind the\nworker bridge. The polyfill app checks mouse, wheel, keys and touch\nat dpr 1 and 2. Cloth checks that it boots and keeps drawing. Give\nthe worker devicePixelRatio, which the first run found missing.\n\n    bazel test --config=wasm //tools/web_test:all",
          "timestamp": "2026-11-29T16:57:12+09:00",
          "tree_id": "1ba91a835f2884df30956a1d33d2ade0abedba07",
          "url": "https://github.com/miinso/simpac/commit/fad575fb29a03a1f0d0df7d579cc2aad4bc8c5d9"
        },
        "date": 1795939815616,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 3.836726471912672,
            "unit": "ms/iter",
            "extra": "iterations: 569\ncpu: 3.836124077328647 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 18.768300444392835,
            "unit": "ms/iter",
            "extra": "iterations: 118\ncpu: 18.766807364406784 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 85.25065422058105,
            "unit": "ms/iter",
            "extra": "iterations: 25\ncpu: 85.24410524000004 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d5c3cb3134bc71e18322ec5f8647f3d76734fa83",
          "message": "test: browser tests for wasm apps, main and worker (#12)\n\nRun wasm apps in headless chrome on the main thread and behind the\nworker bridge. The polyfill app checks mouse, wheel, keys and touch\nat dpr 1 and 2. Cloth checks that it boots and keeps drawing. Give\nthe worker devicePixelRatio, which the first run found missing.\n\n    bazel test --config=wasm //tools/web_test:all",
          "timestamp": "2026-11-29T08:10:29Z",
          "tree_id": "1ba91a835f2884df30956a1d33d2ade0abedba07",
          "url": "https://github.com/miinso/simpac/commit/d5c3cb3134bc71e18322ec5f8647f3d76734fa83"
        },
        "date": 1795939949053,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.827495630505015,
            "unit": "ms/iter",
            "extra": "iterations: 309\ncpu: 6.8267177540453075 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 32.50202792031424,
            "unit": "ms/iter",
            "extra": "iterations: 70\ncpu: 32.49860057142857 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 136.27389272054037,
            "unit": "ms/iter",
            "extra": "iterations: 15\ncpu: 136.25514419999996 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "3e69217b74314c41ca2795e91828e8fb59dc2ee6",
          "message": "test: acceptance test for the site\n\nBuilds the site with vitepress, serves it with the vercel headers and\nopens the pages that mount an app: ready, drawing, isolated, wasm\nfetched once, and ready again after leaving and coming back. Not\nhermetic, it uses small/vue/node_modules.\n\n  bazel test //small/vue:site_test",
          "timestamp": "2026-11-29T19:30:32+09:00",
          "tree_id": "ffc3ec601be5ea7a21e6641fbe9e83ed05a51de7",
          "url": "https://github.com/miinso/simpac/commit/3e69217b74314c41ca2795e91828e8fb59dc2ee6"
        },
        "date": 1795949502692,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 2.897444703038706,
            "unit": "ms/iter",
            "extra": "iterations: 737\ncpu: 2.8972181967435544 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 15.615196092754392,
            "unit": "ms/iter",
            "extra": "iterations: 141\ncpu: 15.61387541843972 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 74.32404057732944,
            "unit": "ms/iter",
            "extra": "iterations: 29\ncpu: 74.3163722068965 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "75a768e110090fbc19ec368e99b0716a7c058645",
          "message": "refactor: split, test and speed up bridge (#13)\n\n* refactor: split worker bridge into modules\n\nThe bridge moves from one file with the worker as a string to plain\nes modules in web/bridge, started as a module worker. The app script\nstays classic, so the worker fetches it and runs it as global code.\n\n* fix: stop prefetching the wasm in the worker\n\nAn app built with assertions aborts when wasmBinary is passed but not\nlisted in INCOMING_MODULE_JS_API. locateFile already points the loader\nat the wasm, so the test server now serves main.wasm for real.\n\n* test: unit tests for the worker bridge\n\nRun with node --test through bazel, no browser and no wasm:\nbazel test //web/bridge:unit_test\n\n* test: name unit tests Given/When/Then\n\nGherkin keywords are capitalized: Given, When, Then.\n\n* test: move browser tests to node:test\n\nThe hand-written check loop and ok/FAIL printing go away. Steps are\nnamed Given/When/Then and grouped by device with describe.\n\n* test: find runfiles with the bazel launcher\n\nsh_test's use_bash_launcher provides rlocation, so run.sh no longer\ncarries its own manifest lookup.\n\n* build: pin node 22 for js tests\n\nTests ran whatever node was on PATH. The toolchain has its own name,\nso emsdk keeps the node it asked for.\n\n* test: serve the site's isolation headers\n\nThe test server now sends the COOP, COEP and CORP headers from\nsmall/vue/vercel.json, and the smoke test checks the page is cross\norigin isolated. Main and worker hosts both load under them.\n\n* test: cover a 1x canvas on a 2x screen\n\nSimpac.vue keeps the canvas at 1x on desktop, whatever the screen is.\nThe hosts take the canvas ratio as a parameter. The harness also learns\nto time a load, restart the worker app and read process memory.\n\n* test: fail a smoke test on a slow load\n\nNavigation to the first resize must take under 3 s. It takes about\n1 s for cloth here. The measured time is printed on every run.\n\n* test: restarting a worker app frees memory\n\nSix stop/start cycles must not grow the page process, read from the\nos. Skipping terminate grows it by about 60 mb per cycle, which the\ntest catches. This is why the worker path exists.\n\n* build: wasm config defaults to opt\n\nWhat ships is optimized, and the browser tests time the load. An\nunoptimized cloth takes twice as long to come up. -c dbg still wins.\n\n* test: tighten load and restart budgets to 1 s\n\nCloth loads in about 0.45 s and restarts in about 0.35 s. Browser tests\nnow run one at a time, since a second chrome skews the timing.\n\n* test: draw with the real gpu when there is one\n\nSoftware rendering made a webgl context in a worker cost about\n300 ms, which hid everything else in the load time. The smoke test\nprints which renderer it ran on.\n\n* test: host hooks move to window.app\n\nwindow.stop is a browser builtin, so a check for it passed on the\nmain thread host too.\n\n* perf: build the cloth wasm as its own file\n\nWithout SINGLE_FILE the browser compiles the wasm while it downloads.\nOn a GTX 1660 Ti the worker load goes from about 400 to 340 ms and the\nrestart from about 390 to 300 ms. main.wasm now ships next to main.js.\n\n* perf: build the polyfill wasm as its own file\n\nSame as cloth: no SINGLE_FILE, so the wasm can compile while it\ndownloads and the page can hold the compiled module.\n\n* perf: page keeps the compiled wasm for workers\n\nA worker that ends takes its compiled code with it, so every restart\nran cold code: the same scene load took 125 ms in a worker and 70 ms\non the main thread. The page now compiles the wasm once per url and\nhands the module to each worker. Cloth restarts in about 150 ms, down\nfrom 280. A test checks the wasm is fetched once over many restarts.\n\n* tools: cpu profile of an app load, by function\n\nprofile.mjs attaches to the worker before its first instruction and\nprints where the load time went. This is how the cold wasm code after\na worker restart was found. small/cloth/BUILD has the command.\n\n* test: track app memory against an empty page\n\nThe memory test now also limits what an app adds to an empty page\nwhile it runs and after it stops, and prints both. It runs on polyfill\ntoo: a near-empty app shows what any app costs. cloth adds about 95 mb\nrunning and 44 stopped, polyfill 47 and 42.\n\n* fix: declare polyfill's embedded files as inputs\n\nThe link reads resources/fonts through --embed-file but did not list\nthem, so it failed in the linux sandbox. Windows has no sandbox and\nnever noticed.\n\n* test: skip time limits under software rendering\n\nWithout a gpu a cloth restart takes 1 to 1.6 s on linux, against\n0.15 s with one. The time is still printed, and the test shows as\nskipped, not passed.\n\n* test: split the harness into three pieces\n\nserve() is a static server with the site headers, launch() is chrome\nwith cdp, and open() puts both behind one wasm app as before. The site\ntest needs the first two without an app.\n\n* site: fresh cloth and polyfill builds, wasm-url\n\nThe builds in docs/public were from March. The new ones ship main.wasm\nnext to main.js, and the two pages pass wasm-url so the page compiles\nthe wasm once and keeps it across visits.\n\n* test: acceptance test for the site\n\nBuilds the site with vitepress, serves it with the vercel headers and\nopens the pages that mount an app: ready, drawing, isolated, wasm\nfetched once, and ready again after leaving and coming back. Not\nhermetic, it uses small/vue/node_modules.\n\n  bazel test //small/vue:site_test",
          "timestamp": "2026-11-29T19:54:27+09:00",
          "tree_id": "ffc3ec601be5ea7a21e6641fbe9e83ed05a51de7",
          "url": "https://github.com/miinso/simpac/commit/75a768e110090fbc19ec368e99b0716a7c058645"
        },
        "date": 1795949744124,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.653443822320902,
            "unit": "ms/iter",
            "extra": "iterations: 318\ncpu: 6.653000213836477 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 30.214078184487164,
            "unit": "ms/iter",
            "extra": "iterations: 69\ncpu: 30.21140528985508 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 129.75625693798065,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 129.74597975 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "eedf0d2c8bf6f66de61f270fedf10cf200262e97",
          "message": "test: check what a stop gives back, not what stays\n\nWith another program on the gpu the same build read 20 mb higher at\nevery point, and the limit on what stays after a stop failed. What a\nstop gives back is the gap between two readings a moment apart, and it\nwas 51 mb for cloth both ways. The limit while running is now loose.",
          "timestamp": "2026-11-29T20:13:49+09:00",
          "tree_id": "337f89afb6d9535733aaf0c9eee9b42f14443337",
          "url": "https://github.com/miinso/simpac/commit/eedf0d2c8bf6f66de61f270fedf10cf200262e97"
        },
        "date": 1795951335743,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.412845441490222,
            "unit": "ms/iter",
            "extra": "iterations: 471\ncpu: 4.412529630573249 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 22.193894527926304,
            "unit": "ms/iter",
            "extra": "iterations: 101\ncpu: 22.19182507920792 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 101.93915594191779,
            "unit": "ms/iter",
            "extra": "iterations: 21\ncpu: 101.93217371428582 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8869bffaba47c6fe97cd3c14b23f9040a1d5dcdb",
          "message": "refactor: one message table for the bridge (#14)\n\n* refactor: route bridge messages through tables\n\nprotocol.js lists every message between the page and the worker. Each\nside handles them in one table, and a message outside the list is\nreported as an error, not dropped. The four rpc answers become one\nreply message. The stats message goes: nothing in the repo used it.\n\n* test: unit tests for both ends of the bridge\n\nindex.js runs against a fake Worker and worker/app.js against a fake\nscope, so neither needs a browser. Both check that their table has\nexactly the messages protocol.js lists.\n\n* test: check what a stop gives back, not what stays\n\nWith another program on the gpu the same build read 20 mb higher at\nevery point, and the limit on what stays after a stop failed. What a\nstop gives back is the gap between two readings a moment apart, and it\nwas 51 mb for cloth both ways. The limit while running is now loose.",
          "timestamp": "2026-11-29T20:25:56+09:00",
          "tree_id": "337f89afb6d9535733aaf0c9eee9b42f14443337",
          "url": "https://github.com/miinso/simpac/commit/8869bffaba47c6fe97cd3c14b23f9040a1d5dcdb"
        },
        "date": 1795951649097,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 4.250370786988066,
            "unit": "ms/iter",
            "extra": "iterations: 481\ncpu: 4.249953885654885 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 20.153011267001812,
            "unit": "ms/iter",
            "extra": "iterations: 104\ncpu: 20.151858759615386 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 96.64513848044656,
            "unit": "ms/iter",
            "extra": "iterations: 22\ncpu: 96.63954677272723 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "minseo.park.cs@gmail.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "distinct": true,
          "id": "2accaf8aaed2abfbe5ec92f113256eb7a9306249",
          "message": "test: end the chrome tree before cleanup\n\nOn windows a plain kill left chrome's children holding the profile for\nseconds on a busy machine, and rmSync's own retries gave up at once.",
          "timestamp": "2026-11-30T12:14:07+09:00",
          "tree_id": "88fa629d9e0cb6aad4289d69bddc3cef1e2dc930",
          "url": "https://github.com/miinso/simpac/commit/2accaf8aaed2abfbe5ec92f113256eb7a9306249"
        },
        "date": 1796012128005,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.599407287160302,
            "unit": "ms/iter",
            "extra": "iterations: 314\ncpu: 6.598234907643312 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 30.035119661143128,
            "unit": "ms/iter",
            "extra": "iterations: 71\ncpu: 30.03226390140845 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 134.7776730855306,
            "unit": "ms/iter",
            "extra": "iterations: 15\ncpu: 134.7555475999999 ms\nthreads: 1"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "46559594+miinso@users.noreply.github.com",
            "name": "Minseo Park",
            "username": "miinso"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c16f501040732860aec01d15a819130244a44a29",
          "message": "fix: bridge input, errors and stale wasm (#15)\n\n* fix: bridge input, errors and early shutdown\n\nA blur now reaches the window target so glfw lets go of held keys, a\nhidden tab releases every mouse button, and the canvas size is sent\nwith input off. A worker that fails to load or a command that throws is\nreported to the page, and an app shut down while loading stops once it\nis up.\n\n* refactor: drop unused emit_worker_event\n\nNothing calls it, and the bridge would report its message as unknown.\n\n* test: leave no chrome profile behind\n\nRemoving the profile right after the kill failed on windows while\nchrome's children still held it. launch() now also waits for the port\nfile to be written and for the page target to exist.\n\n* fix: keep an app's script and wasm as a pair\n\nThe page compiled the wasm once per tab while the worker fetched the\nscript fresh on every start, so a tab left open across a rebuild could\nrun a new script against old wasm. The page now fetches both together,\nkeeps them together, and sends the script text to the worker.\n\n* test: end the chrome tree before cleanup\n\nOn windows a plain kill left chrome's children holding the profile for\nseconds on a busy machine, and rmSync's own retries gave up at once.",
          "timestamp": "2026-11-30T13:18:18+09:00",
          "tree_id": "88fa629d9e0cb6aad4289d69bddc3cef1e2dc930",
          "url": "https://github.com/miinso/simpac/commit/c16f501040732860aec01d15a819130244a44a29"
        },
        "date": 1796012397433,
        "tool": "googlecpp",
        "benches": [
          {
            "name": "BM_ClothImplicit/50/real_time",
            "value": 6.099909216493041,
            "unit": "ms/iter",
            "extra": "iterations: 364\ncpu: 6.099408824175824 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/100/real_time",
            "value": 29.62999408309524,
            "unit": "ms/iter",
            "extra": "iterations: 74\ncpu: 29.62745141891893 ms\nthreads: 1"
          },
          {
            "name": "BM_ClothImplicit/200/real_time",
            "value": 130.8334916830063,
            "unit": "ms/iter",
            "extra": "iterations: 16\ncpu: 130.82749543749995 ms\nthreads: 1"
          }
        ]
      }
    ]
  }
}
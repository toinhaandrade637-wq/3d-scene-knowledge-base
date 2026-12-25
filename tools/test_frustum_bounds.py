"""原创的保守裁剪几何测试；不依赖 Three.js、GPU 或第三方数据。"""
import random
import unittest


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


# Perspective volume: 1 <= z <= 20; abs(x) <= z, abs(y) <= z.
PLANES = [((0, 0, 1), -1), ((0, 0, -1), 20),
          ((1, 0, 1), 0), ((-1, 0, 1), 0),
          ((0, 1, 1), 0), ((0, -1, 1), 0)]


def box_visible(bounds):
    low, high = bounds
    for normal, offset in PLANES:
        support = tuple(high[i] if normal[i] >= 0 else low[i] for i in range(3))
        if dot(normal, support) + offset < -1e-10:
            return False
    return True


def bounds_for(points):
    return tuple(min(p[i] for p in points) for i in range(3)), tuple(max(p[i] for p in points) for i in range(3))


def exact_triangle_intersection(triangle):
    polygon = list(triangle)
    for normal, offset in PLANES:
        if not polygon:
            return False
        out = []
        for a, b in zip(polygon, polygon[1:] + polygon[:1]):
            fa, fb = dot(normal, a)+offset, dot(normal, b)+offset
            if fa >= 0:
                out.append(a)
            if (fa >= 0) != (fb >= 0):
                t = fa/(fa-fb)
                out.append(tuple(x+t*(y-x) for x, y in zip(a, b)))
        polygon = out
    return bool(polygon)


class FrustumBoundsTest(unittest.TestCase):
    def test_cross_cell_triangle(self):
        tri = [(8, 0, 3), (8, 1, 3), (2, 0, 3)]
        # A centroid lies in x=[6,9]; a third vertex reaches into the frustum.
        self.assertFalse(box_visible(((6, -1, 2), (9, 2, 4))))
        self.assertTrue(box_visible(bounds_for(tri)))
        self.assertTrue(exact_triangle_intersection(tri))

    def test_boundary_and_exclusion(self):
        self.assertTrue(box_visible(((3, 0, 3), (3, 0, 3))))
        self.assertFalse(box_visible(((30, 0, 1), (32, 3, 4))))

    def test_random_triangles(self):
        rng = random.Random(20261224)
        visible = culled = extra = 0
        for _ in range(10000):
            tri = [tuple(rng.uniform(-30, 30) for _ in range(3)) for _ in range(3)]
            exact = exact_triangle_intersection(tri)
            conservative = box_visible(bounds_for(tri))
            if exact:
                visible += 1
                self.assertTrue(conservative, tri)
            elif conservative:
                extra += 1
            else:
                culled += 1
        self.assertGreater(visible, 0)
        self.assertGreater(culled, 0)
        print(f"seed=20261224 cases=10000 exact_visible={visible} conservative_extra={extra} safely_excluded={culled} false_negative=0")


if __name__ == "__main__":
    unittest.main()

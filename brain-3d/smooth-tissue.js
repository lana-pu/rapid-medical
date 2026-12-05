import { Float32BufferAttribute, Vector3 } from 'three';

// Three Taubin passes soften the triangulation while reducing shrinkage.
export function smoothTissue(source) {
  const position = source.getAttribute('position');
  const indices = source.index;
  if (!indices || !position || source.morphAttributes.position?.length) return source;

  const count = position.count;
  const neighbors = Array.from({ length: count }, () => []);
  const edges = new Map();

  function addEdge(a, b) {
    if (a === b) return;
    if (a > b) [a, b] = [b, a];
    const key = a * count + b;
    if (!edges.has(key)) {
      neighbors[a].push(b);
      neighbors[b].push(a);
    }
    edges.set(key, (edges.get(key) || 0) + 1);
  }

  for (let i = 0; i + 2 < indices.count; i += 3) {
    const a = indices.getX(i);
    const b = indices.getX(i + 1);
    const c = indices.getX(i + 2);
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }

  const fixed = new Uint8Array(count);
  for (const [edge, references] of edges) {
    if (references === 2) continue;
    fixed[Math.floor(edge / count)] = 1;
    fixed[edge % count] = 1;
  }

  const original = new Float32BufferAttribute(count * 3, 3);
  for (let i = 0; i < count; i++) {
    original.setXYZ(i, position.getX(i), position.getY(i), position.getZ(i));
  }
  let points = original.array.slice();
  let next = points.slice();
  for (const factor of [.49, -.51, .49, -.51, .49, -.51]) {
    for (let i = 0; i < count; i++) {
      const adjacent = neighbors[i];
      if (fixed[i] || !adjacent.length) continue;
      for (let axis = 0; axis < 3; axis++) {
        const offset = 3 * i + axis;
        let sum = 0;
        for (const neighbor of adjacent) sum += points[3 * neighbor + axis];
        next[offset] = points[offset] + factor * (sum / adjacent.length - points[offset]);
      }
    }
    [points, next] = [next, points];
  }

  source.computeBoundingBox();
  const limit = source.boundingBox.getSize(new Vector3()).length() * .032;
  const displacement = new Vector3();
  for (let i = 0; i < points.length; i += 3) {
    displacement.set(
      points[i] - original.array[i],
      points[i + 1] - original.array[i + 1],
      points[i + 2] - original.array[i + 2],
    ).clampLength(0, limit);
    points[i] = original.array[i] + displacement.x;
    points[i + 1] = original.array[i + 1] + displacement.y;
    points[i + 2] = original.array[i + 2] + displacement.z;
  }

  const geometry = source.clone();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  const originalNormals = source.getAttribute('normal');
  if (originalNormals) {
    const result = geometry.getAttribute('normal');
    const oldNormal = new Vector3();
    const newNormal = new Vector3();
    for (let i = 0; i < count; i++) {
      oldNormal.fromBufferAttribute(originalNormals, i);
      newNormal.fromBufferAttribute(result, i).lerp(oldNormal, fixed[i] ? 1 : .22).normalize();
      result.setXYZ(i, newNormal.x, newNormal.y, newNormal.z);
    }
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

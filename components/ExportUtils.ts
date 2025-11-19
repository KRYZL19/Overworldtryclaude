import * as THREE from 'three';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Export utility for 3D scenes
 * Note: This provides a basic framework for exporting.
 * For full glTF/FBX export, you'd need to integrate GLTFExporter/FBXExporter from three.js examples
 */

export interface ExportOptions {
  format: 'gltf' | 'obj' | 'json';
  filename?: string;
}

/**
 * Export scene to a file format
 * This is a simplified version that exports the scene structure as JSON
 * For production, integrate GLTFExporter from 'three/examples/jsm/exporters/GLTFExporter'
 */
export async function exportScene(
  scene: THREE.Scene,
  options: ExportOptions = { format: 'gltf' }
): Promise<void> {
  const { format, filename = `overworld-map.${format}` } = options;

  try {
    let content: string;

    switch (format) {
      case 'gltf':
        content = await exportToGLTF(scene);
        break;
      case 'obj':
        content = exportToOBJ(scene);
        break;
      case 'json':
        content = exportToJSON(scene);
        break;
      default:
        throw new Error(`Unsupported format: ${format}`);
    }

    // Save to file system
    const fileUri = `${FileSystem.documentDirectory}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, content);

    // Share the file
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri);
    }

    console.log(`Exported to ${fileUri}`);
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

/**
 * Export to glTF format (simplified)
 * For full glTF export, use: import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter'
 */
async function exportToGLTF(scene: THREE.Scene): Promise<string> {
  // This is a simplified representation
  // In production, use the official GLTFExporter
  const gltf = {
    asset: {
      version: '2.0',
      generator: 'Overworld Map Exporter',
    },
    scene: 0,
    scenes: [
      {
        name: 'Overworld Map',
        nodes: [0, 1, 2],
      },
    ],
    nodes: extractNodes(scene),
    meshes: extractMeshes(scene),
    materials: extractMaterials(scene),
  };

  return JSON.stringify(gltf, null, 2);
}

/**
 * Export to OBJ format (simplified)
 */
function exportToOBJ(scene: THREE.Scene): string {
  let objContent = '# Overworld Map 3D Export\n';
  objContent += '# Created with Three.js\n\n';

  let vertexOffset = 1;

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      const geometry = object.geometry;
      const positionAttribute = geometry.getAttribute('position');

      if (positionAttribute) {
        objContent += `o ${object.name || 'Object'}\n`;

        // Vertices
        for (let i = 0; i < positionAttribute.count; i++) {
          const x = positionAttribute.getX(i);
          const y = positionAttribute.getY(i);
          const z = positionAttribute.getZ(i);
          objContent += `v ${x} ${y} ${z}\n`;
        }

        // Faces (simplified - assumes triangles)
        const indexCount = geometry.index ? geometry.index.count : positionAttribute.count;
        for (let i = 0; i < indexCount; i += 3) {
          const a = vertexOffset + i;
          const b = vertexOffset + i + 1;
          const c = vertexOffset + i + 2;
          objContent += `f ${a} ${b} ${c}\n`;
        }

        vertexOffset += positionAttribute.count;
        objContent += '\n';
      }
    }
  });

  return objContent;
}

/**
 * Export to JSON format (Three.js scene format)
 */
function exportToJSON(scene: THREE.Scene): string {
  return JSON.stringify(scene.toJSON(), null, 2);
}

// Helper functions for glTF export
function extractNodes(scene: THREE.Scene): any[] {
  const nodes: any[] = [];
  let nodeIndex = 0;

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      nodes.push({
        name: object.name || `Node_${nodeIndex}`,
        mesh: nodeIndex,
        translation: object.position.toArray(),
        rotation: object.quaternion.toArray(),
        scale: object.scale.toArray(),
      });
      nodeIndex++;
    }
  });

  return nodes;
}

function extractMeshes(scene: THREE.Scene): any[] {
  const meshes: any[] = [];

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      meshes.push({
        name: object.name || 'Mesh',
        primitives: [
          {
            attributes: {
              POSITION: 0,
            },
            material: 0,
          },
        ],
      });
    }
  });

  return meshes;
}

function extractMaterials(scene: THREE.Scene): any[] {
  const materials: any[] = [];

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh && object.material) {
      const material = object.material as THREE.MeshStandardMaterial;
      materials.push({
        name: material.name || 'Material',
        pbrMetallicRoughness: {
          baseColorFactor: [
            material.color.r,
            material.color.g,
            material.color.b,
            material.opacity,
          ],
          metallicFactor: material.metalness || 0,
          roughnessFactor: material.roughness || 1,
        },
      });
    }
  });

  return materials;
}

/**
 * Get scene statistics
 */
export function getSceneStats(scene: THREE.Scene): {
  vertices: number;
  triangles: number;
  objects: number;
  materials: number;
} {
  let vertices = 0;
  let triangles = 0;
  let objects = 0;
  const materialsSet = new Set();

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      objects++;
      const geometry = object.geometry;
      const positionAttribute = geometry.getAttribute('position');

      if (positionAttribute) {
        vertices += positionAttribute.count;
        triangles += geometry.index
          ? geometry.index.count / 3
          : positionAttribute.count / 3;
      }

      if (object.material) {
        materialsSet.add(object.material);
      }
    }
  });

  return {
    vertices,
    triangles: Math.floor(triangles),
    objects,
    materials: materialsSet.size,
  };
}

'use client';
import { useState, useCallback, useRef } from 'react';
import { saveDiagram } from '@/utils/diagramStore';

const DEFAULT_NODE = { shape: 'rounded', color: '#EEF0FF', icon: '', imageUrl: '', w: 140, h: 64 };

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function useDiagramStore() {
  const idRef = useRef(0);
  const [diagramId, setDiagramId] = useState(() => makeId('diagram'));
  const [diagramName, setDiagramName] = useState('Untitled diagram');
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);

  const addNode = useCallback((x = 60, y = 60) => {
    idRef.current += 1;
    const id = makeId('node');
    const node = { id, x, y, label: `Node ${idRef.current}`, ...DEFAULT_NODE };
    setNodes((prev) => [...prev, node]);
    setSelectedNodeId(id);
    setSelectedEdgeId(null);
    return id;
  }, []);

  const updateNode = useCallback((id, patch) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }, []);

  const deleteNode = useCallback((id) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.fromId !== id && e.toId !== id));
    setSelectedNodeId((prev) => (prev === id ? null : prev));
  }, []);

  const addEdge = useCallback((fromId, toId) => {
    if (fromId === toId) return;
    setEdges((prev) => {
      const exists = prev.some((e) => e.fromId === fromId && e.toId === toId);
      if (exists) return prev;
      return [...prev, { id: makeId('edge'), fromId, toId }];
    });
  }, []);

  const deleteEdge = useCallback((id) => {
    setEdges((prev) => prev.filter((e) => e.id !== id));
    setSelectedEdgeId((prev) => (prev === id ? null : prev));
  }, []);

  const deleteSelected = useCallback(() => {
    if (selectedNodeId) deleteNode(selectedNodeId);
    if (selectedEdgeId) deleteEdge(selectedEdgeId);
  }, [selectedNodeId, selectedEdgeId, deleteNode, deleteEdge]);

  const loadDiagram = useCallback((diagram) => {
    setDiagramId(diagram.id);
    setDiagramName(diagram.name || 'Untitled diagram');
    setNodes(diagram.nodes || []);
    setEdges(diagram.edges || []);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const newDiagram = useCallback(() => {
    setDiagramId(makeId('diagram'));
    setDiagramName('Untitled diagram');
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const persist = useCallback(async () => {
    const diagram = { id: diagramId, name: diagramName || 'Untitled diagram', nodes, edges, updatedAt: Date.now() };
    await saveDiagram(diagram);
    return diagram;
  }, [diagramId, diagramName, nodes, edges]);

  return {
    diagramId,
    diagramName,
    setDiagramName,
    nodes,
    edges,
    selectedNodeId,
    selectedEdgeId,
    setSelectedNodeId,
    setSelectedEdgeId,
    addNode,
    updateNode,
    deleteNode,
    addEdge,
    deleteEdge,
    deleteSelected,
    loadDiagram,
    newDiagram,
    persist,
  };
}

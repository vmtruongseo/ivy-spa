import { useState, useCallback, useRef, useEffect } from 'react';
import { CanvasElement, CanvasPage, DesignerState, ElementType } from '../types/designer';

const MAX_HISTORY = 50;

const createInitialPage = (name: string = 'Front'): CanvasPage => ({
  id: crypto.randomUUID(),
  name,
  elements: [],
  backgroundColor: '#ffffff',
});

export const useDesigner = (initialData?: { pages: CanvasPage[] }) => {
  const [state, setState] = useState<DesignerState>(() => {
    const pages = initialData?.pages || [createInitialPage('Front'), createInitialPage('Back')];
    return {
      pages,
      activePageId: pages[0].id,
      selectedIds: [],
      scale: 1,
      history: [pages],
      historyIndex: 0,
      clipboard: [],
      isDragging: false,
      isResizing: false,
      isRotating: false,
    };
  });

  // --- History Management ---
  const pushHistory = useCallback((newPages: CanvasPage[]) => {
    setState(prev => {
      const newHistory = prev.history.slice(0, prev.historyIndex + 1);
      newHistory.push(newPages);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      
      return {
        ...prev,
        pages: newPages,
        history: newHistory,
        historyIndex: newHistory.length - 1
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState(prev => {
      if (prev.historyIndex <= 0) return prev;
      const newIndex = prev.historyIndex - 1;
      return {
        ...prev,
        pages: prev.history[newIndex],
        historyIndex: newIndex,
        selectedIds: [] // Clear selection on undo to avoid issues
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState(prev => {
      if (prev.historyIndex >= prev.history.length - 1) return prev;
      const newIndex = prev.historyIndex + 1;
      return {
        ...prev,
        pages: prev.history[newIndex],
        historyIndex: newIndex,
        selectedIds: []
      };
    });
  }, []);

  // --- Page Management ---
  const activePage = state.pages.find(p => p.id === state.activePageId) || state.pages[0];

  const setActivePage = useCallback((pageId: string) => {
    setState(prev => ({ ...prev, activePageId: pageId, selectedIds: [] }));
  }, []);

  // --- Element Management ---
  const addElement = useCallback((element: Partial<CanvasElement>) => {
    const newElement: CanvasElement = {
      id: crypto.randomUUID(),
      type: 'text',
      x: 50,
      y: 50,
      width: 100,
      height: 50,
      rotation: 0,
      zIndex: activePage.elements.length,
      visible: true,
      locked: false,
      style: { fill: '#000000', fontSize: 20 },
      ...element
    } as CanvasElement;

    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? { ...p, elements: [...p.elements, newElement] }
        : p
    );

    pushHistory(newPages);
  }, [state.pages, state.activePageId, activePage.elements.length, pushHistory]);

  const updateElements = useCallback((ids: string[], updates: Partial<CanvasElement>) => {
    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? {
            ...p,
            elements: p.elements.map(el => 
              ids.includes(el.id) ? { ...el, ...updates } : el
            )
          }
        : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, pushHistory]);

  const removeElements = useCallback((ids: string[]) => {
    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? { ...p, elements: p.elements.filter(el => !ids.includes(el.id)) }
        : p
    );
    pushHistory(newPages);
    setState(prev => ({ ...prev, selectedIds: [] }));
  }, [state.pages, state.activePageId, pushHistory]);

  // --- Selection ---
  const selectElement = useCallback((id: string, multi: boolean = false) => {
    setState(prev => ({
      ...prev,
      selectedIds: multi 
        ? (prev.selectedIds.includes(id) ? prev.selectedIds.filter(i => i !== id) : [...prev.selectedIds, id])
        : [id]
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedIds: [] }));
  }, []);

  // --- Grouping ---
  const groupElements = useCallback(() => {
    if (state.selectedIds.length < 2) return;

    const groupId = crypto.randomUUID();
    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? {
            ...p,
            elements: p.elements.map(el => 
              state.selectedIds.includes(el.id) ? { ...el, groupId } : el
            )
          }
        : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, state.selectedIds, pushHistory]);

  const ungroupElements = useCallback(() => {
    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? {
            ...p,
            elements: p.elements.map(el => 
              state.selectedIds.includes(el.id) ? { ...el, groupId: undefined } : el
            )
          }
        : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, state.selectedIds, pushHistory]);

  // --- Alignment ---
  const alignElements = useCallback((type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (state.selectedIds.length < 2) return;

    const elements = activePage.elements.filter(el => state.selectedIds.includes(el.id));
    if (elements.length === 0) return;

    // Calculate bounds
    const minX = Math.min(...elements.map(e => e.x));
    const maxX = Math.max(...elements.map(e => e.x + e.width));
    const minY = Math.min(...elements.map(e => e.y));
    const maxY = Math.max(...elements.map(e => e.y + e.height));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const updates: Record<string, Partial<CanvasElement>> = {};

    elements.forEach(el => {
      switch (type) {
        case 'left': updates[el.id] = { x: minX }; break;
        case 'center': updates[el.id] = { x: centerX - el.width / 2 }; break;
        case 'right': updates[el.id] = { x: maxX - el.width }; break;
        case 'top': updates[el.id] = { y: minY }; break;
        case 'middle': updates[el.id] = { y: centerY - el.height / 2 }; break;
        case 'bottom': updates[el.id] = { y: maxY - el.height }; break;
      }
    });

    const newPages = state.pages.map(p => 
      p.id === state.activePageId 
        ? {
            ...p,
            elements: p.elements.map(el => 
              updates[el.id] ? { ...el, ...updates[el.id] } : el
            )
          }
        : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, state.selectedIds, activePage.elements, pushHistory]);

  // --- Layer Management ---
  const bringToFront = useCallback(() => {
    if (state.selectedIds.length === 0) return;
    
    const currentElements = [...activePage.elements];
    const selected = currentElements.filter(el => state.selectedIds.includes(el.id));
    const others = currentElements.filter(el => !state.selectedIds.includes(el.id));
    
    // Reorder: others first, then selected (on top)
    const newElements = [...others, ...selected];
    
    // Update zIndex based on new order
    const updatedElements = newElements.map((el, index) => ({ ...el, zIndex: index }));
    
    const newPages = state.pages.map(p => 
      p.id === state.activePageId ? { ...p, elements: updatedElements } : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, state.selectedIds, activePage.elements, pushHistory]);

  const sendToBack = useCallback(() => {
    if (state.selectedIds.length === 0) return;
    
    const currentElements = [...activePage.elements];
    const selected = currentElements.filter(el => state.selectedIds.includes(el.id));
    const others = currentElements.filter(el => !state.selectedIds.includes(el.id));
    
    // Reorder: selected first (at bottom), then others
    const newElements = [...selected, ...others];
    
    // Update zIndex based on new order
    const updatedElements = newElements.map((el, index) => ({ ...el, zIndex: index }));
    
    const newPages = state.pages.map(p => 
      p.id === state.activePageId ? { ...p, elements: updatedElements } : p
    );
    pushHistory(newPages);
  }, [state.pages, state.activePageId, state.selectedIds, activePage.elements, pushHistory]);

  const setPageElements = useCallback((pageId: string, elements: CanvasElement[]) => {
    const newPages = state.pages.map(p => 
      p.id === pageId ? { ...p, elements } : p
    );
    pushHistory(newPages);
  }, [state.pages, pushHistory]);

  return {
    state,
    activePage,
    actions: {
      setActivePage,
      addElement,
      updateElements,
      setPageElements,
      removeElements,
      selectElement,
      clearSelection,
      groupElements,
      ungroupElements,
      alignElements,
      bringToFront,
      sendToBack,
      undo,
      redo,
      pushHistory // Exposed for drag operations to push final state
    }
  };
};


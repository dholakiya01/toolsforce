'use client';
import { useState, useCallback, useMemo, useRef } from 'react';

const emptyItem = () => ({ description: '', quantity: 1, rate: 0 });

// Manages a dynamic list of invoice line items — add/remove/update rows and
// derive the subtotal. Kept generic enough to reuse for quotes/estimates later.
export function useInvoiceItems() {
    const idCounter = useRef(0);
    const makeId = () => {
        idCounter.current += 1;
        return `item-${idCounter.current}`;
    };

    const [items, setItems] = useState(() => [{ id: makeId(), ...emptyItem() }]);

    const addItem = useCallback(() => {
        setItems((prev) => [...prev, { id: makeId(), ...emptyItem() }]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const removeItem = useCallback((id) => {
        setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
    }, []);

    const updateItem = useCallback((id, field, value) => {
        setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    }, []);

    const reset = useCallback(() => {
        setItems([{ id: makeId(), ...emptyItem() }]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const subtotal = useMemo(
        () => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0),
        [items]
    );

    return { items, addItem, removeItem, updateItem, reset, subtotal };
}
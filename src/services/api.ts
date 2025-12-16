// Definimos la estructura de un Ítem del Pañol
// El signo '?' en id significa que es opcional (al crear uno nuevo no tiene ID aún)
export interface Item {
  id?: number;
  nombre: string;
  categoria: string;
  stock: number;
}

const API_URL = 'http://127.0.0.1:8000/api';

export const getItems = async (): Promise<Item[]> => {
  try {
    const response = await fetch(`${API_URL}/items/`);
    if (!response.ok) {
      throw new Error('Error de red al obtener items');
    }
    return await response.json();
  } catch (error) {
    console.error("Error en getItems:", error);
    return [];
  }
};

export const createItem = async (itemData: Item): Promise<Item> => {
  try {
    const response = await fetch(`${API_URL}/items/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(itemData),
    });
    if (!response.ok) {
      throw new Error('Error al crear item');
    }
    return await response.json();
  } catch (error) {
    console.error("Error en createItem:", error);
    throw error;
  }
};

export const deleteItem = async (id: number): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/items/${id}/`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Error al eliminar item');
    }
    return true;
  } catch (error) {
    console.error("Error en deleteItem:", error);
    throw error;
  }
};
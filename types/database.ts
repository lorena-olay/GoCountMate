/**
 * Tipos de la base de datos, escritos a mano para que coincidan con
 * supabase/migrations/0001_initial_schema.sql.
 *
 * La forma (Row / Insert / Update / Relationships por tabla, mas Views,
 * Functions, Enums y CompositeTypes) es la que exige supabase-js. Si falta
 * alguna de esas claves el esquema deja de encajar en su restriccion interna
 * y todas las consultas pasan a tiparse como `never`, sin error evidente.
 *
 * Si el esquema cambia, se pueden regenerar con:
 *   npx supabase gen types typescript --project-id <id> > types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type ProfileRow = {
  id: string;
  full_name: string | null;
  store_name: string | null;
  created_at: string;
  updated_at: string;
}

export type ProductRow = {
  id: string;
  user_id: string;
  name: string;
  brand: string;
  sku: string;
  barcode: string | null;
  category: string;
  image_url: string | null;
  expected_stock: number | null;
  created_at: string;
  updated_at: string;
}

export type InventoryCountRow = {
  id: string;
  user_id: string;
  product_id: string;
  image_url: string | null;
  estimated_count: number;
  confirmed_count: number;
  confidence: number | null;
  notes: string | null;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<Omit<ProfileRow, 'id'>> & { id: string };
        Update: Partial<Omit<ProfileRow, 'id' | 'created_at'>>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Omit<ProductRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<ProductRow, 'id' | 'user_id' | 'created_at'>>;
        Relationships: [];
      };
      inventory_counts: {
        Row: InventoryCountRow;
        Insert: Omit<InventoryCountRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<InventoryCountRow, 'id' | 'user_id' | 'created_at'>>;
        Relationships: [
          {
            foreignKeyName: 'inventory_counts_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

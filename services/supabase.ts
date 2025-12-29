
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.45.0';

// تم تحديث الرابط والمفتاح بعنوان مشروعك الذي زودتني به
const SUPABASE_URL = 'https://sgywqkgjrecshuyrjgji.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNneXdxa2dqcmVjc2h1eXJqZ2ppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5MzMxMzQsImV4cCI6MjA4MjUwOTEzNH0.Fv25lvmEN09cDf5OOVkfAQQX6qQbqClPWLP0IumbZq8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const cloudDb = {
  // جلب كافة البيانات من جدول معين
  async getAll(table: string) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.error(`Error fetching ${table}:`, error);
      return null;
    }
    return data;
  },

  // حفظ أو تحديث سجل
  async upsert(table: string, payload: any) {
    const { data, error } = await supabase
      .from(table)
      .upsert(payload, { onConflict: 'id' });
    if (error) {
      console.error(`Error upserting to ${table}:`, error);
      throw error;
    }
    return data;
  },

  // حذف سجل
  async delete(table: string, id: string) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    if (error) {
      console.error(`Error deleting from ${table}:`, error);
      throw error;
    }
  }
};

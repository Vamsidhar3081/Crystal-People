import { supabase } from './supabase.js';

const friendly = (error) => {
  const msg = error?.message || 'Unknown error';
  if (/fetch|network|failed to/i.test(msg)) {
    return 'Could not reach the database. If the Supabase project was inactive it may be paused - resume it from the Supabase dashboard.';
  }
  return msg;
};

export async function fetchReviews({ employeeId } = {}) {
  let q = supabase
    .from('reviews')
    .select('*')
    .order('review_month', { ascending: false })
    .limit(500);
  if (employeeId) q = q.eq('employee_id', employeeId);
  const { data, error } = await q;
  if (error) throw new Error(friendly(error));
  return data || [];
}

// One row per employee per month: re-submitting the same month updates it.
export async function saveReview(review) {
  const { data, error } = await supabase
    .from('reviews')
    .upsert(review, { onConflict: 'employee_id,review_month' })
    .select()
    .single();
  if (error) throw new Error(friendly(error));
  return data;
}

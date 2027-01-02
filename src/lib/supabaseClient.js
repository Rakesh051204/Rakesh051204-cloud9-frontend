import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://mmjpstyylopxcduchxfe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1tanBzdHl5bG9weGNkdWNoeGZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMzkxNzYsImV4cCI6MjA5NjgxNTE3Nn0.NwLO7cgqzPIc_eY2tE6Hi7CWsWhNJGQGpzQVjxGMXfs'
);

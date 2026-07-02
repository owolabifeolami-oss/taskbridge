
-- Anyone signed in can read media (we'll use signed URLs for privacy if needed)
CREATE POLICY "Authenticated read task-media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'task-media');
CREATE POLICY "Users upload own task-media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'task-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users update own task-media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'task-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users delete own task-media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'task-media' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Avatars: same pattern
CREATE POLICY "Authenticated read avatars" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars');
CREATE POLICY "Users upload own avatar" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users update own avatar" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

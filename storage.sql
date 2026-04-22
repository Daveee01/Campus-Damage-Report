-- Create storage bucket for report images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('reports', 'reports', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

-- Enable storage policies
CREATE POLICY "Public Access" ON storage.objects
    FOR SELECT USING (bucket_id = 'reports');

CREATE POLICY "Auth Upload" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'reports');

CREATE POLICY "Auth Update" ON storage.objects
    FOR UPDATE USING (bucket_id = 'reports');

CREATE POLICY "Auth Delete" ON storage.objects
    FOR DELETE USING (bucket_id = 'reports');
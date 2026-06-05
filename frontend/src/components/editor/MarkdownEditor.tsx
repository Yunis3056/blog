'use client';

import { Editor } from '@bytemd/react';
import gfm from '@bytemd/plugin-gfm';
import highlight from '@bytemd/plugin-highlight';
import api from '@/lib/api';

const plugins = [gfm(), highlight()];

export function MarkdownEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded border border-border bg-white dark:bg-gray-900">
      <Editor
        value={value}
        plugins={plugins}
        onChange={onChange}
        uploadImages={async (files) => {
          const formData = new FormData();
          files.forEach((file) => formData.append('files', file));
          const response = await api.post('/media/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });

          return response.data.data.map(
            (item: { url: string; originalName: string }) => ({
              url: item.url,
              alt: item.originalName,
              title: item.originalName,
            }),
          );
        }}
      />
    </div>
  );
}

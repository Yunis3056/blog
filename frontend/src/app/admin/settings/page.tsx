'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import api from '@/lib/api';
import type { SiteConfig } from '@/types';

const defaultConfig: SiteConfig = {
  site_name: '',
  site_description: '',
  site_url: '',
  giscus_repo: '',
  giscus_repo_id: '',
  giscus_category: 'Announcements',
  giscus_category_id: '',
};

export default function AdminSettingsPage() {
  const [config, setConfig] = useState<SiteConfig>(defaultConfig);
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [configMessage, setConfigMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [error, setError] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    api
      .get('/config/admin')
      .then((response) => setConfig({ ...defaultConfig, ...response.data.data }))
      .catch(() => setError('加载站点配置失败'));
  }, []);

  const updateConfigField = (key: keyof SiteConfig, value: string) => {
    setConfig((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveConfig = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setConfigMessage('');
    setSavingConfig(true);

    try {
      const response = await api.put('/config', config);
      setConfig({ ...defaultConfig, ...response.data.data });
      setConfigMessage('站点配置已保存，前台页面会在刷新后读取新配置。');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '保存站点配置失败');
    } finally {
      setSavingConfig(false);
    }
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setPasswordMessage('');

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setError('两次输入的新密码不一致');
      return;
    }

    setSavingPassword(true);
    try {
      await api.post('/auth/password', {
        old_password: passwordForm.old_password,
        new_password: passwordForm.new_password,
      });
      setPasswordForm({
        old_password: '',
        new_password: '',
        confirm_password: '',
      });
      setPasswordMessage('密码已修改，下次登录请使用新密码。');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '修改密码失败');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">站点设置</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          管理站点展示信息、评论配置和管理员密码。
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <form
          onSubmit={saveConfig}
          className="space-y-5 rounded border border-border bg-white p-5 dark:bg-gray-800"
        >
          <div>
            <h2 className="text-lg font-semibold">站点信息</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              这些内容会用于首页展示、RSS、Sitemap 和 SEO 元信息。
            </p>
          </div>

          <Field label="站点名称">
            <input
              value={config.site_name}
              onChange={(event) => updateConfigField('site_name', event.target.value)}
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </Field>

          <Field label="站点描述">
            <textarea
              value={config.site_description}
              onChange={(event) =>
                updateConfigField('site_description', event.target.value)
              }
              className="min-h-24 w-full rounded border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </Field>

          <Field label="站点 URL">
            <input
              value={config.site_url}
              onChange={(event) => updateConfigField('site_url', event.target.value)}
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              placeholder="https://example.com"
              required
            />
          </Field>

          <div className="border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Giscus 评论</h2>
          </div>

          <Field label="仓库">
            <input
              value={config.giscus_repo || ''}
              onChange={(event) => updateConfigField('giscus_repo', event.target.value)}
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              placeholder="owner/repo"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="仓库 ID">
              <input
                value={config.giscus_repo_id || ''}
                onChange={(event) =>
                  updateConfigField('giscus_repo_id', event.target.value)
                }
                className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              />
            </Field>
            <Field label="分类">
              <input
                value={config.giscus_category || ''}
                onChange={(event) =>
                  updateConfigField('giscus_category', event.target.value)
                }
                className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              />
            </Field>
          </div>

          <Field label="分类 ID">
            <input
              value={config.giscus_category_id || ''}
              onChange={(event) =>
                updateConfigField('giscus_category_id', event.target.value)
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
            />
          </Field>

          {configMessage && (
            <p className="rounded border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-300">
              {configMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={savingConfig}
            className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {savingConfig ? '保存中...' : '保存配置'}
          </button>
        </form>

        <form
          onSubmit={savePassword}
          className="h-fit space-y-4 rounded border border-border bg-white p-5 dark:bg-gray-800"
        >
          <div>
            <h2 className="text-lg font-semibold">修改密码</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              新密码至少 8 位。
            </p>
          </div>

          <Field label="当前密码">
            <input
              type="password"
              value={passwordForm.old_password}
              onChange={(event) =>
                setPasswordForm((current) => ({
                  ...current,
                  old_password: event.target.value,
                }))
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </Field>

          <Field label="新密码">
            <input
              type="password"
              minLength={8}
              value={passwordForm.new_password}
              onChange={(event) =>
                setPasswordForm((current) => ({
                  ...current,
                  new_password: event.target.value,
                }))
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </Field>

          <Field label="确认新密码">
            <input
              type="password"
              minLength={8}
              value={passwordForm.confirm_password}
              onChange={(event) =>
                setPasswordForm((current) => ({
                  ...current,
                  confirm_password: event.target.value,
                }))
              }
              className="w-full rounded border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </Field>

          {passwordMessage && (
            <p className="rounded border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-300">
              {passwordMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={savingPassword}
            className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {savingPassword ? '修改中...' : '修改密码'}
          </button>
        </form>
      </div>
    </AdminShell>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

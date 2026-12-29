import type { Metadata } from 'next';
import { SulavSAdminLogin } from '@/components/brand/SulavSAdminLogin';

export const metadata: Metadata = {
  title: 'SulavS Admin · Sign In',
  description: 'Sign in to access the SulavS Corporate Administration Portal.',
};

export default function RootAdminLoginPage() {
  return <SulavSAdminLogin />;
}

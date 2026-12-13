import { ReactNode } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

if (!googleClientId && import.meta.env.DEV) {
  console.warn('VITE_GOOGLE_CLIENT_ID is not set in environment variables');
}

interface GoogleOAuthRouteWrapperProps {
  children: ReactNode;
}

const GoogleOAuthRouteWrapper = ({ children }: GoogleOAuthRouteWrapperProps) => (
  <GoogleOAuthProvider clientId={googleClientId || ''}>
    {children}
  </GoogleOAuthProvider>
);

export default GoogleOAuthRouteWrapper;

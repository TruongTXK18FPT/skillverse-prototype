import React from 'react';
import NotFoundHud from '../../components/error-hud/NotFoundHud';
import { useSeoMeta } from '../../hooks/useSeoMeta';

const NotFoundPage: React.FC = () => {
  useSeoMeta({
    title: '404 – Không tìm thấy trang | SkillVerse',
    description: 'Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển trên SkillVerse.',
    robots: 'noindex, nofollow',
  });
  return <NotFoundHud />;
};

export default NotFoundPage;
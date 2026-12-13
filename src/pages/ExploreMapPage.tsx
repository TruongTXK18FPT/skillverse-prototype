import React from 'react';
import ExploreMap from '../components/explore/ExploreMap';
import { useNavigate } from 'react-router-dom';
import { useSeoMeta } from '../hooks/useSeoMeta';

const ExploreMapPage: React.FC = () => {
  useSeoMeta({
    title: 'Bản đồ Khám phá Vũ trụ Kỹ năng | SkillVerse',
    description: 'Khám phá bản đồ học tập tương tác SkillVerse: lộ trình AI, khóa học thực chiến, Mentor 1:1, việc làm và Portfolio số.',
    canonical: '/explore',
  });
  const navigate = useNavigate();

  const handleClose = () => {
    // Use replace to go back to the previous page instead of home
    navigate(-1);
  };

  return <ExploreMap onClose={handleClose} />;
};

export default ExploreMapPage;
// Odyssey-themed Job Board - Zone 4: The Wormhole
// This page uses the new Odyssey design system with isolated CSS classes (odyssey-* prefix)
import JobsOdysseyPage from '../../components/jobs-odyssey/JobsOdysseyPage';
import { useSeoMeta } from '../../hooks/useSeoMeta';

const JobsPage = () => {
  useSeoMeta({
    title: 'Việc làm Công nghệ & Dự án Ngắn hạn | SkillVerse Jobs',
    description: 'Tìm kiếm cơ hội việc làm toàn thời gian, thực tập và dự án freelance ngắn hạn đã xác thực doanh nghiệp trên SkillVerse.',
    canonical: '/jobs',
  });
  return <JobsOdysseyPage />;
};

export default JobsPage;
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronDown,
  MessageCircle,
  BookOpen,
  Shield,
  CreditCard,
  Users,
  Mail,
  Phone,
  MapPin,
  HelpCircle,
  Send,
  CheckCircle,
  AlertCircle,
  Ticket,
  Clock,
  FileText,
  List,
  RefreshCw,
  XCircle,
  Cpu,
  Briefcase,
  Building2,
  Copy,
  Check,
  PlusCircle,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { confirmAction } from '../../context/ConfirmDialogContext';
import MeowlKuruLoader from '../../components/kuru-loader/MeowlKuruLoader';
import supportService, {
  TicketResponse,
  TicketMessageResponse,
} from '../../services/supportService';
import '../../styles/HelpCenter.css';
import { useSeoMeta } from '../../hooks/useSeoMeta';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

interface FAQCategory {
  id: string;
  title: string;
  shortTitle: string;
  icon: React.ElementType;
  faqs: FAQItem[];
}

interface TicketForm {
  subject: string;
  category: string;
  priority: string;
  description: string;
  email: string;
}

const FAQ_CATEGORIES: FAQCategory[] = [
  {
    id: 'overview',
    title: '1. Tổng quan & Tài khoản',
    shortTitle: 'Tổng quan & Tài khoản',
    icon: BookOpen,
    faqs: [
      {
        id: 1,
        question: '1. Skillverse là gì và khác gì so với các nền tảng học trực tuyến khác?',
        answer:
          'Skillverse là hệ sinh thái học tập, thực hành và kết nối việc làm tích hợp AI vận hành theo vòng lặp khép kín Learn – Practice – Earn (Định hướng nghề nghiệp → Học kỹ năng → Thực hành dự án thực tế → Xây dựng Skill Wallet → Tạo thu nhập & Tuyển dụng). Thay vì chỉ xem video thụ động, bạn được AI xây dựng lộ trình cá nhân hóa theo khung năng lực chuẩn SFIA 9, học qua dự án thực tế, có Mentor 1-1 xác thực kỹ năng và kết nối trực tiếp tới các cơ hội việc làm/micro-jobs.',
      },
      {
        id: 2,
        question: '2. Ai có thể sử dụng Skillverse?',
        answer:
          'Nền tảng phục vụ 3 nhóm người dùng chính:\n• Học viên (Student / Learner): Sinh viên, người mới tốt nghiệp, người chuyển đổi nghề nghiệp và người tự học.\n• Cố vấn / Giảng viên (Mentor): Chuyên gia ngành muốn xây dựng khóa học, cố vấn 1-1 và xác thực kỹ năng cho học viên.\n• Doanh nghiệp (Business / Recruiter): Startup và SMEs cần đăng tin tuyển dụng, giao dự án thực tế (micro-jobs) và tìm kiếm nhân sự đã được kiểm chứng năng lực.',
      },
      {
        id: 3,
        question: '3. Tôi cần điều kiện gì để đăng ký tài khoản?',
        answer:
          'Người dùng từ đủ 16 tuổi trở lên có thể đăng ký tài khoản miễn phí. Đối với các giao dịch thanh toán, đặt lịch Mentor hoặc nhận thu nhập từ micro-jobs, người dùng cần có đủ năng lực hành vi dân sự theo quy định pháp luật (hoặc có sự đồng ý của người giám hộ hợp pháp).',
      },
    ],
  },
  {
    id: 'ai-learning',
    title: '2. Học tập, Meowl AI & Ví Kỹ năng (Skill Wallet)',
    shortTitle: 'Meowl AI & Skill Wallet',
    icon: Cpu,
    faqs: [
      {
        id: 4,
        question: '4. AI Roadmap và Study Planner hoạt động như thế nào?',
        answer:
          'Sau khi bạn làm bài đánh giá năng lực đầu vào (Assessment) và nhập mục tiêu nghề nghiệp, hệ thống AI sẽ phân tích lỗ hổng kỹ năng (Skill Gaps) để tạo Lộ trình học tập (AI Roadmap) kèm các mốc thời gian cụ thể. Từ đó, Study Planner tự động chia nhỏ thành các nhiệm vụ học tập theo lịch trình để bạn dễ dàng bám sát tiến độ.',
      },
      {
        id: 5,
        question: '5. Trợ lý ảo Meowl AI có thể hỗ trợ những gì?',
        answer:
          'Meowl AI hoạt động 24/7 giúp bạn giải đáp thắc mắc về lộ trình nghề nghiệp, gợi ý khóa học phù hợp, chấm điểm tự động bài tập/dự án, đưa ra nhận xét chi tiết và hỗ trợ tổng hợp hồ sơ thành CV chuyên nghiệp (Auto-CV).',
      },
      {
        id: 6,
        question: '6. Dữ liệu trò chuyện với Meowl AI và mã nguồn dự án của tôi có bị gửi ra ngoài không?',
        answer:
          'Không. Toàn bộ hệ thống AI và RAG của Skillverse được triển khai độc lập trên máy chủ GPU riêng của dự án, không đẩy dữ liệu trò chuyện, bài làm hay CV của bạn sang các API AI công cộng không kiểm soát bên ngoài.',
      },
      {
        id: 7,
        question: '7. Skill Wallet là gì? Chứng chỉ của Skillverse có giá trị không?',
        answer:
          'Skill Wallet (Ví Kỹ năng) là hồ sơ năng lực số lưu trữ các kỹ năng bạn đã hoàn thành thông qua bài kiểm tra, dự án thực tế và được Mentor/AI xác thực. Bạn có thể chia sẻ liên kết Skill Wallet trực tiếp cho nhà tuyển dụng để chứng minh năng lực thực chiến. Lưu ý: Đây là chứng nhận kỹ năng nghề nghiệp thực tế trên hệ thống Skillverse, không thay thế bằng cấp thuộc hệ thống giáo dục quốc dân.',
      },
    ],
  },
  {
    id: 'premium',
    title: '3. Gói Premium & Thanh toán',
    shortTitle: 'Premium & Thanh toán',
    icon: CreditCard,
    faqs: [
      {
        id: 8,
        question: '8. Skillverse có những gói thành viên nào?',
        answer:
          'Bạn có thể bắt đầu miễn phí hoặc nâng cấp theo tháng với 3 gói Premium để mở rộng hạn mức AI và tính năng nâng cao:\n• Student Package (29.000đ/tháng): Hạn mức hỏi đáp Expert AI cơ bản, tạo nhiều AI Roadmap, Portfolio tự động và huy hiệu Crown Silver.\n• Skill+ (79.000đ/tháng): Hạn mức hỏi đáp Expert AI và số lượng AI Roadmap mở rộng, Portfolio AI nâng cao và huy hiệu Crown Gold.\n• Mentor Pro (249.000đ/tháng): Không giới hạn AI Career Advisor, không giới hạn AI Roadmap Builder, trợ lý học tập AI toàn diện và huy hiệu Crown Diamond Luxury.\n(Chi tiết hạn mức mới nhất luôn được cập nhật tại trang skillverse.vn/premium).',
      },
      {
        id: 9,
        question: '9. Tôi thanh toán bằng hình thức nào và có được hoàn tiền gói Premium không?',
        answer:
          'Mọi giao dịch nạp ví và nâng cấp gói trên Skillverse đều được xử lý an toàn qua cổng thanh toán PayOS. Gói Premium đã kích hoạt và đã phát sinh sử dụng quyền lợi (hỏi đáp AI, tạo Roadmap, xuất CV) sẽ không được hoàn tiền, ngoại trừ trường hợp bị trừ tiền trùng lặp hoặc lỗi kỹ thuật nghiêm trọng từ phía hệ thống khiến bạn không thể sử dụng quá 72 giờ liên tục.',
      },
    ],
  },
  {
    id: 'escrow',
    title: '4. Cố vấn 1-1 (Mentorship), Micro-jobs & Cơ chế Ký quỹ (Escrow)',
    shortTitle: 'Mentorship & Escrow',
    icon: Briefcase,
    faqs: [
      {
        id: 10,
        question: '10. Cơ chế Ký quỹ (PayOS Escrow) bảo vệ tôi như thế nào?',
        answer:
          'Khi bạn đặt lịch Mentor 1-1 hoặc Doanh nghiệp giao một dự án Micro-job, số tiền thanh toán sẽ được khóa tạm thời an toàn trong hệ thống Escrow thay vì chuyển thẳng ngay lập tức. Tiền chỉ được giải ngân vào ví người cung cấp dịch vụ sau khi buổi cố vấn/sản phẩm bàn giao hoàn tất đúng cam kết và không phát sinh khiếu nại hợp lệ.',
      },
      {
        id: 11,
        question: '11. Tôi muốn hủy lịch cố vấn 1-1 đã đặt thì có được hoàn tiền không?',
        answer:
          '• Hoàn tiền 100% vào Ví nội bộ: Nếu Mentor từ chối/hủy lịch, Mentor vắng mặt, hoặc Học viên chủ động hủy lịch trước tối thiểu 12 giờ so với giờ hẹn.\n• Không hoàn tiền: Nếu Học viên hủy sát giờ (dưới 12 giờ) hoặc vắng mặt không báo trước (khoản phí sẽ được chuyển cho Mentor để bù đắp thời gian giữ lịch).',
      },
      {
        id: 12,
        question: '12. Nếu xảy ra sự cố (Mentor không vào phòng, sản phẩm bàn giao sai yêu cầu...) tôi phải làm gì?',
        answer:
          'Hãy gửi yêu cầu khiếu nại qua mục Support Tickets / Report Violation trong vòng 24 giờ (đối với Mentorship) hoặc 72 giờ (đối với Micro-jobs) kèm bằng chứng. Hệ thống sẽ đóng băng khoản tiền Escrow ngay lập tức và Quản trị viên Skillverse sẽ đóng vai trò trọng tài phân xử dựa trên dữ liệu lưu trên hệ thống (lịch sử chat, thời gian tham gia phòng học Jitsi/Meet, file bàn giao) trong vòng 3–7 ngày làm việc.\nLưu ý: Skillverse không hỗ trợ giải quyết các giao dịch chuyển khoản tự phát bên ngoài Nền tảng.',
      },
    ],
  },
  {
    id: 'mentor-business',
    title: '5. Dành cho Mentor & Doanh nghiệp',
    shortTitle: 'Mentor & Doanh nghiệp',
    icon: Building2,
    faqs: [
      {
        id: 13,
        question: '13. Làm thế nào để trở thành Mentor hoặc Doanh nghiệp được xác thực trên Skillverse?',
        answer:
          'Bạn cần đăng ký tài khoản theo vai trò tương ứng và hoàn tất bước Xác minh danh tính (eKYC) để nhận trạng thái xác thực. Ngoài ra, mọi khóa học mới hoặc tin tuyển dụng/micro-jobs đăng tải đều sẽ đi qua quy trình kiểm duyệt của Quản trị viên trước khi hiển thị công khai.',
      },
      {
        id: 14,
        question: '14. Quy trình xác minh CCCD có an toàn không? Skillverse có lưu hình ảnh CCCD của tôi không?',
        answer:
          'Skillverse cam kết không lưu trữ bất kỳ hình ảnh CCCD gốc nào trên máy chủ hay cơ sở dữ liệu. Khi bạn tải ảnh lên, hệ thống chỉ truyền tạm trong bộ nhớ qua kết nối mã hóa sang công nghệ AI (FPT.AI) để bóc tách thông tin định danh dạng văn bản (họ tên, số CCCD, ngày sinh), sau đó xóa ảnh ngay lập tức (0 giây lưu trữ). Quản trị viên sẽ duyệt thủ công chỉ dựa trên dữ liệu văn bản đã trích xuất để đối chiếu khớp với tài khoản và tên chủ tài khoản ngân hàng của bạn.',
      },
      {
        id: 15,
        question: '15. Tỷ lệ chia sẻ doanh thu và quy trình rút tiền cho Mentor như thế nào?',
        answer:
          'Mentor nhận 80% doanh thu từ các buổi cố vấn và hoạt động giảng dạy hợp lệ (Skillverse thu 20% phí vận hành nền tảng). Để rút tiền từ Ví nội bộ về ngân hàng, tài khoản phải hoàn tất xác minh danh tính và tên chủ tài khoản ngân hàng phải trùng khớp 100% với họ tên đã xác thực eKYC. Lệnh rút tiền sẽ được bộ phận Tài chính/Admin kiểm duyệt và giải ngân theo lịch xử lý định kỳ.',
      },
    ],
  },
  {
    id: 'maintenance-privacy',
    title: '6. Bảo trì hệ thống, Quyền riêng tư & Hỗ trợ',
    shortTitle: 'Bảo trì & Quyền riêng tư',
    icon: Shield,
    faqs: [
      {
        id: 16,
        question: '16. Khi Skillverse tạm đóng bảo trì nâng cấp (dự kiến đến 01/01/2027), dữ liệu và gói Premium của tôi có bị ảnh hưởng không?',
        answer:
          'Toàn bộ dữ liệu tài khoản, lộ trình học tập, chứng chỉ trong Skill Wallet, Coin Wallet và số dư ví tiền thật của bạn được sao lưu và bảo toàn nguyên vẹn 100%. Các gói Premium còn hiệu lực trong thời gian bảo trì sẽ được tự động cộng bù số ngày sử dụng tương ứng.',
      },
      {
        id: 17,
        question: '17. Tôi có thể yêu cầu chỉnh sửa hoặc xóa dữ liệu cá nhân của mình không?',
        answer:
          'Có. Theo Nghị định 13/2023/NĐ-CP, bạn có quyền truy cập, chỉnh sửa hồ sơ, bật/tắt chế độ công khai Portfolio trực tiếp trên tài khoản, hoặc gửi email yêu cầu xóa dữ liệu/tài khoản về tranxuantin1234@gmail.com. Skillverse sẽ xác minh và phản hồi trong vòng 72 giờ làm việc (riêng nhật ký giao dịch tài chính sẽ được lưu trữ 5–10 năm theo quy định của Luật Kế toán).',
      },
      {
        id: 18,
        question: '18. Làm thế nào để liên hệ đội ngũ hỗ trợ của Skillverse?',
        answer:
          'Nếu không tìm thấy câu trả lời tại đây, bạn có thể liên hệ trực tiếp với chúng tôi qua:\n• Email hỗ trợ kỹ thuật & tài khoản: tranxuantin1234@gmail.com\n• Email hợp tác doanh nghiệp & pháp lý: skillverse.contact@gmail.com\n• Hotline: 0931 430 662\n• Địa chỉ: Lô E2a-7, Đường D1, Phường Long Thạnh Mỹ, Thành phố Thủ Đức, Thành phố Hồ Chí Minh',
      },
    ],
  },
];

const TICKET_CATEGORIES = [
  { value: 'general', label: 'Câu hỏi chung' },
  { value: 'technical', label: 'Lỗi kỹ thuật' },
  { value: 'payment', label: 'Thanh toán, Escrow & Hoàn tiền' },
  { value: 'account', label: 'Tài khoản, eKYC & Bảo mật' },
  { value: 'course', label: 'Khóa học, Mentor & Micro-jobs' },
  { value: 'suggestion', label: 'Góp ý & Đề xuất' },
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Thấp', color: '#10b981' },
  { value: 'medium', label: 'Trung bình', color: '#f59e0b' },
  { value: 'high', label: 'Cao / Khẩn cấp', color: '#ef4444' },
];

const QUICK_TEMPLATES = [
  {
    label: 'Khiếu nại Escrow / Mentor 1-1',
    category: 'payment',
    priority: 'high',
    subject: 'Yêu cầu hỗ trợ tranh chấp / hoàn tiền Escrow',
    description:
      '• Mã giao dịch / lịch hẹn:\n• Thời gian diễn ra:\n• Mô tả sự cố & bằng chứng đính kèm:\n',
  },
  {
    label: 'Lỗi thanh toán Premium',
    category: 'payment',
    priority: 'high',
    subject: 'Hỗ trợ kiểm tra giao dịch gói Premium PayOS',
    description:
      '• Gói đã thanh toán (Student / Skill+ / Mentor Pro):\n• Thời gian chuyển khoản:\n• Mô tả lỗi gặp phải:\n',
  },
  {
    label: 'Xác minh eKYC / Rút tiền',
    category: 'account',
    priority: 'medium',
    subject: 'Hỗ trợ xác minh danh tính eKYC / rút tiền',
    description:
      '• Vai trò (Mentor / Doanh nghiệp):\n• Tình trạng hồ sơ hiện tại:\n• Vấn đề cần hỗ trợ:\n',
  },
  {
    label: 'Báo lỗi kỹ thuật / Meowl AI',
    category: 'technical',
    priority: 'medium',
    subject: 'Báo cáo lỗi kỹ thuật trên nền tảng',
    description:
      '• Trang / tính năng gặp lỗi:\n• Thiết bị & trình duyệt:\n• Mô tả chi tiết các bước tái hiện lỗi:\n',
  },
];

const STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Đang chờ' },
  { value: 'IN_PROGRESS', label: 'Đang xử lý' },
  { value: 'RESPONDED', label: 'Đã phản hồi' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CLOSED', label: 'Đã đóng' },
];

const HelpCenter: React.FC = () => {
  useSeoMeta({
    title: 'Trung tâm Trợ giúp & Câu hỏi Thường gặp | SkillVerse',
    description: 'Giải đáp thắc mắc, hướng dẫn tài khoản, thanh toán, xác thực và gửi phiếu hỗ trợ nhanh cho đội ngũ SkillVerse.',
    canonical: '/help-center',
  });
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [openFaqIds, setOpenFaqIds] = useState<number[]>([1]);
  const [activeTab, setActiveTab] = useState<'faq' | 'create' | 'mytickets'>('faq');

  // Create Ticket state
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketCode, setTicketCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [ticketForm, setTicketForm] = useState<TicketForm>({
    subject: '',
    category: 'general',
    priority: 'medium',
    description: '',
    email: user?.email || '',
  });

  // My Tickets state
  const [myTickets, setMyTickets] = useState<TicketResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TicketResponse | null>(null);
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingError, setTrackingError] = useState('');

  // Chat state
  const [showChatModal, setShowChatModal] = useState(false);
  const [messages, setMessages] = useState<TicketMessageResponse[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.email && !ticketForm.email) {
      setTicketForm((prev) => ({ ...prev, email: user.email || '' }));
    }
  }, [user?.email, ticketForm.email]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_CATEGORIES.filter(
      (cat) => activeCategoryId === 'all' || cat.id === activeCategoryId
    )
      .map((cat) => ({
        ...cat,
        faqs: q
          ? cat.faqs.filter(
              (faq) =>
                faq.question.toLowerCase().includes(q) ||
                faq.answer.toLowerCase().includes(q)
            )
          : cat.faqs,
      }))
      .filter((cat) => cat.faqs.length > 0);
  }, [searchQuery, activeCategoryId]);

  const totalMatchingFaqs = useMemo(
    () => filteredCategories.reduce((sum, cat) => sum + cat.faqs.length, 0),
    [filteredCategories]
  );

  const toggleFaq = (id: number) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const fetchMyTickets = async () => {
    if (!user?.id && !user?.email) return;
    setLoadingTickets(true);
    try {
      const tickets = user?.id
        ? await supportService.getMyTickets(user.id)
        : await supportService.getTicketsByEmail(user?.email || '');
      setMyTickets(tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleTrackTicket = async (codeOverride?: string) => {
    const code = (codeOverride ?? trackingCode).trim();
    if (!code) return;
    setTrackingError('');
    setLoadingTickets(true);
    try {
      const ticket = await supportService.getTicketByCode(code);
      setSelectedTicket(ticket);
    } catch {
      setTrackingError('Không tìm thấy ticket với mã này. Vui lòng kiểm tra lại.');
      setSelectedTicket(null);
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchMessages = async (code: string) => {
    try {
      const msgs = await supportService.getTicketMessages(code);
      setMessages(msgs);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleOpenChat = async (ticket: TicketResponse) => {
    setSelectedTicket(ticket);
    setShowChatModal(true);
    await fetchMessages(ticket.ticketCode);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedTicket || selectedTicket.status === 'CLOSED') return;
    setSendingMessage(true);
    try {
      const msg = await supportService.sendTicketMessage(selectedTicket.ticketCode, {
        content: newMessage,
        senderEmail: user?.email || selectedTicket.email,
        senderName: user?.email?.split('@')[0] || 'Người dùng',
        senderType: 'USER',
        senderId: user?.id,
      });
      setMessages((prev) => [...prev, msg]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!selectedTicket || selectedTicket.status === 'CLOSED') return;
    const confirmed = await confirmAction(
      'Bạn có chắc muốn đóng ticket này? Sau khi đóng, bạn sẽ không thể gửi tin nhắn nữa.'
    );
    if (!confirmed) return;
    try {
      const updated = await supportService.closeTicket(selectedTicket.id);
      setSelectedTicket(updated);
      setMyTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (error) {
      console.error('Error closing ticket:', error);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (activeTab === 'mytickets' && user) {
      fetchMyTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, user]);

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const response = await supportService.createTicket({
        email: ticketForm.email,
        subject: ticketForm.subject,
        category: ticketForm.category.toUpperCase(),
        priority: ticketForm.priority.toUpperCase(),
        description: ticketForm.description,
        userId: user?.id,
      });
      setTicketCode(response.ticketCode);
      setTicketSubmitted(true);
      setTicketForm({
        subject: '',
        category: 'general',
        priority: 'medium',
        description: '',
        email: user?.email || '',
      });
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : 'Có lỗi xảy ra khi gửi yêu cầu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setTicketForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const applyTemplate = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setTicketForm((prev) => ({
      ...prev,
      category: tpl.category,
      priority: tpl.priority,
      subject: tpl.subject,
      description: tpl.description,
    }));
  };

  const handleCopyCode = () => {
    if (!ticketCode) return;
    navigator.clipboard?.writeText(ticketCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleTrackSubmittedTicket = () => {
    setTrackingCode(ticketCode);
    setActiveTab('mytickets');
    setTicketSubmitted(false);
    handleTrackTicket(ticketCode);
  };

  const filteredMyTickets = useMemo(() => {
    if (statusFilter === 'ALL') return myTickets;
    return myTickets.filter((t) => t.status === statusFilter);
  }, [myTickets, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: myTickets.length };
    myTickets.forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return counts;
  }, [myTickets]);

  const getStatusInfo = (status: string) => {
    const map: Record<string, { label: string; color: string }> = {
      PENDING: { label: 'Đang chờ', color: '#f59e0b' },
      RESPONDED: { label: 'Đã phản hồi', color: '#38bdf8' },
      IN_PROGRESS: { label: 'Đang xử lý', color: '#818cf8' },
      COMPLETED: { label: 'Hoàn thành', color: '#10b981' },
      CLOSED: { label: 'Đã đóng', color: '#94a3b8' },
    };
    return map[status] || { label: status, color: '#94a3b8' };
  };

  const getPriorityLabel = (priority?: string) => {
    const p = PRIORITY_LEVELS.find((item) => item.value === (priority || '').toLowerCase());
    return p || { label: priority || 'Trung bình', color: '#f59e0b' };
  };

  const getCategoryLabel = (cat: string) =>
    TICKET_CATEGORIES.find((c) => c.value === cat.toLowerCase())?.label || cat;

  const formatDate = (d: string) =>
    new Date(d).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="hc-page">
      {/* HERO SECTION */}
      <header className="hc-hero">
        <div className="hc-hero-inner">
          <div className="hc-hero-badge">
            <HelpCircle size={15} />
            <span>TRUNG TÂM TRỢ GIÚP &amp; HỖ TRỢ TICKET • SKILLVERSE</span>
          </div>

          <h1 className="hc-hero-title">Chúng tôi có thể giúp gì cho bạn?</h1>
          <p className="hc-hero-subtitle">
            Tra cứu nhanh 18 câu hỏi thường gặp về lộ trình AI, Skill Wallet, PayOS Escrow, eKYC
            hoặc gửi và theo dõi Ticket hỗ trợ trực tiếp cùng đội ngũ Skillverse.
          </p>

          {/* Search Bar */}
          <div className="hc-search-wrap">
            <Search size={19} className="hc-search-icon" />
            <input
              type="text"
              className="hc-search-input"
              placeholder="Tìm kiếm câu hỏi (VD: Escrow, hoàn tiền, CCCD, Meowl AI, Premium...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'faq') setActiveTab('faq');
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="hc-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa"
              >
                <XCircle size={17} />
              </button>
            )}
          </div>

          {/* Primary Tab Switcher */}
          <div className="hc-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'faq'}
              className={`hc-tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('faq');
                setTicketSubmitted(false);
              }}
            >
              <FileText size={18} />
              <span>Câu hỏi thường gặp</span>
              <span className="hc-tab-count">18</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'create'}
              className={`hc-tab-btn ${activeTab === 'create' ? 'active' : ''}`}
              onClick={() => setActiveTab('create')}
            >
              <PlusCircle size={18} />
              <span>Gửi Ticket hỗ trợ</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mytickets'}
              className={`hc-tab-btn ${activeTab === 'mytickets' ? 'active' : ''}`}
              onClick={() => setActiveTab('mytickets')}
            >
              <List size={18} />
              <span>Quản lý &amp; Tra cứu Ticket</span>
              {user && myTickets.length > 0 && (
                <span className="hc-tab-count">{myTickets.length}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="hc-container">
        {/* ==============================================================
            TAB 1: FAQ (18 QUESTIONS IN 6 CATEGORIES)
           ============================================================== */}
        {activeTab === 'faq' && (
          <section className="hc-faq-section">
            {/* Category Filter Pills */}
            <div className="hc-cat-pills">
              <button
                type="button"
                className={`hc-cat-pill ${activeCategoryId === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategoryId('all')}
              >
                Tất cả (18)
              </button>
              {FAQ_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`hc-cat-pill ${activeCategoryId === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCategoryId(cat.id)}
                >
                  <cat.icon size={14} />
                  <span>{cat.shortTitle}</span>
                </button>
              ))}
            </div>

            {searchQuery && (
              <div className="hc-search-status">
                Tìm thấy <strong>{totalMatchingFaqs}</strong> kết quả cho từ khóa{' '}
                <strong>&ldquo;{searchQuery}&rdquo;</strong>
              </div>
            )}

            {filteredCategories.length === 0 ? (
              <div className="hc-empty-box">
                <HelpCircle size={36} />
                <h3>Không tìm thấy câu hỏi phù hợp</h3>
                <p>
                  Hãy thử từ khóa khác hoặc gửi Ticket trực tiếp để đội ngũ Skillverse hỗ trợ bạn.
                </p>
                <button
                  type="button"
                  className="hc-btn-primary"
                  onClick={() => setActiveTab('create')}
                >
                  <Ticket size={16} />
                  <span>Gửi Ticket hỗ trợ ngay</span>
                </button>
              </div>
            ) : (
              <div className="hc-faq-groups">
                {filteredCategories.map((category) => (
                  <div key={category.id} className="hc-faq-group">
                    <div className="hc-faq-group-head">
                      <div className="hc-faq-group-icon">
                        <category.icon size={19} />
                      </div>
                      <h2>{category.title}</h2>
                      <span className="hc-faq-group-badge">{category.faqs.length} câu hỏi</span>
                    </div>

                    <div className="hc-accordion">
                      {category.faqs.map((faq) => {
                        const isOpen = Boolean(searchQuery) || openFaqIds.includes(faq.id);
                        return (
                          <div
                            key={faq.id}
                            className={`hc-accordion-item ${isOpen ? 'open' : ''}`}
                          >
                            <button
                              type="button"
                              className="hc-accordion-trigger"
                              onClick={() => toggleFaq(faq.id)}
                              aria-expanded={isOpen}
                            >
                              <span>{faq.question}</span>
                              <ChevronDown
                                size={18}
                                className={`hc-accordion-arrow ${isOpen ? 'rotated' : ''}`}
                              />
                            </button>

                            {isOpen && (
                              <div className="hc-accordion-panel">
                                {faq.answer.split('\n').map((line, lineIdx) => (
                                  <p key={lineIdx}>{line}</p>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Still need help CTA */}
            <div className="hc-cta-banner">
              <div>
                <h3>Vẫn chưa tìm thấy câu trả lời bạn cần?</h3>
                <p>
                  Tạo Ticket hỗ trợ để được đội ngũ kỹ thuật và quản trị viên Skillverse phản hồi
                  chi tiết, theo dõi tiến độ minh bạch.
                </p>
              </div>
              <div className="hc-cta-actions">
                <button
                  type="button"
                  className="hc-btn-primary"
                  onClick={() => setActiveTab('create')}
                >
                  <Ticket size={16} />
                  <span>Gửi Ticket ngay</span>
                  <ArrowRight size={15} />
                </button>
                <Link to="/privacy-policy" className="hc-btn-secondary">
                  Xem Chính sách &amp; Escrow
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ==============================================================
            TAB 2: CREATE TICKET (EASY SUBMISSION + QUICK TEMPLATES)
           ============================================================== */}
        {activeTab === 'create' && (
          <section className="hc-create-section">
            {ticketSubmitted ? (
              <div className="hc-success-card">
                <div className="hc-success-icon">
                  <CheckCircle size={48} />
                </div>
                <h2>Gửi yêu cầu hỗ trợ thành công!</h2>
                <p>
                  Yêu cầu của bạn đã được ghi nhận vào hệ thống. Đội ngũ Skillverse sẽ kiểm tra và
                  phản hồi trong thời gian sớm nhất.
                </p>

                <div className="hc-code-box">
                  <span className="hc-code-label">Mã Ticket của bạn</span>
                  <div className="hc-code-row">
                    <strong>{ticketCode}</strong>
                    <button
                      type="button"
                      className="hc-copy-btn"
                      onClick={handleCopyCode}
                      title="Sao chép mã ticket"
                    >
                      {copiedCode ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copiedCode ? 'Đã sao chép' : 'Sao chép'}</span>
                    </button>
                  </div>
                </div>

                <div className="hc-success-actions">
                  <button
                    type="button"
                    className="hc-btn-primary"
                    onClick={handleTrackSubmittedTicket}
                  >
                    <Search size={16} />
                    <span>Theo dõi ticket này ngay</span>
                  </button>
                  <button
                    type="button"
                    className="hc-btn-secondary"
                    onClick={() => setTicketSubmitted(false)}
                  >
                    <PlusCircle size={16} />
                    <span>Gửi yêu cầu mới</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="hc-create-layout">
                {/* Quick Templates Sidebar */}
                <aside className="hc-templates-panel">
                  <div className="hc-panel-head">
                    <Zap size={17} />
                    <h3>Điền nhanh theo chủ đề</h3>
                  </div>
                  <p className="hc-panel-desc">
                    Chọn mẫu phù hợp để điền sẵn danh mục, mức ưu tiên và cấu trúc thông tin cần
                    thiết:
                  </p>
                  <div className="hc-template-list">
                    {QUICK_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        className="hc-template-btn"
                        onClick={() => applyTemplate(tpl)}
                      >
                        <span>{tpl.label}</span>
                        <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>

                  <div className="hc-sla-box">
                    <h4>Cam kết thời gian xử lý</h4>
                    <ul>
                      <li>
                        <strong>Khiếu nại Mentorship:</strong> Gửi trong 24 giờ sau buổi học
                      </li>
                      <li>
                        <strong>Khiếu nại Micro-jobs:</strong> Gửi trong 72 giờ từ lúc bàn giao
                      </li>
                      <li>
                        <strong>Quyền dữ liệu cá nhân:</strong> Phản hồi tối đa 72 giờ làm việc
                      </li>
                    </ul>
                  </div>
                </aside>

                {/* Ticket Submission Form */}
                <form className="hc-form-card" onSubmit={handleTicketSubmit}>
                  <div className="hc-form-head">
                    <div className="hc-form-icon">
                      <Ticket size={22} />
                    </div>
                    <div>
                      <h2>Tạo Ticket hỗ trợ mới</h2>
                      <p>Cung cấp đầy đủ thông tin giúp bộ phận hỗ trợ xử lý nhanh và chính xác</p>
                    </div>
                  </div>

                  <div className="hc-form-grid">
                    <div className="hc-field">
                      <label htmlFor="hc-email">Email liên hệ *</label>
                      <input
                        id="hc-email"
                        type="email"
                        name="email"
                        value={ticketForm.email}
                        onChange={handleInputChange}
                        placeholder="email@example.com"
                        required
                      />
                    </div>

                    <div className="hc-field">
                      <label htmlFor="hc-category">Danh mục hỗ trợ *</label>
                      <select
                        id="hc-category"
                        name="category"
                        value={ticketForm.category}
                        onChange={handleInputChange}
                        required
                      >
                        {TICKET_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="hc-field hc-full">
                      <label htmlFor="hc-subject">Tiêu đề yêu cầu *</label>
                      <input
                        id="hc-subject"
                        type="text"
                        name="subject"
                        value={ticketForm.subject}
                        onChange={handleInputChange}
                        placeholder="Tóm tắt ngắn gọn vấn đề bạn gặp phải"
                        required
                      />
                    </div>

                    <div className="hc-field hc-full">
                      <label>Mức độ ưu tiên</label>
                      <div className="hc-priority-group">
                        {PRIORITY_LEVELS.map((p) => (
                          <label
                            key={p.value}
                            className={`hc-priority-chip ${
                              ticketForm.priority === p.value ? 'selected' : ''
                            }`}
                            style={{ '--p-color': p.color } as React.CSSProperties}
                          >
                            <input
                              type="radio"
                              name="priority"
                              value={p.value}
                              checked={ticketForm.priority === p.value}
                              onChange={handleInputChange}
                            />
                            <span className="hc-priority-dot" />
                            <span>{p.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="hc-field hc-full">
                      <label htmlFor="hc-description">Mô tả chi tiết *</label>
                      <textarea
                        id="hc-description"
                        name="description"
                        value={ticketForm.description}
                        onChange={handleInputChange}
                        placeholder="Mô tả chi tiết sự cố, mã giao dịch hoặc thời gian xảy ra để chúng tôi hỗ trợ nhanh nhất..."
                        rows={6}
                        required
                      />
                    </div>
                  </div>

                  {submitError && (
                    <div className="hc-alert-error">
                      <AlertCircle size={16} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="hc-form-footer">
                    <span className="hc-form-hint">
                      <AlertCircle size={15} />
                      Lưu lại mã Ticket sau khi gửi để theo dõi và trao đổi trực tiếp.
                    </span>
                    <button type="submit" className="hc-btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <MeowlKuruLoader size="small" text="" />
                          <span>Đang gửi...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Gửi yêu cầu hỗ trợ</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </section>
        )}

        {/* ==============================================================
            TAB 3: MANAGE & TRACK TICKETS
           ============================================================== */}
        {activeTab === 'mytickets' && (
          <section className="hc-tickets-section">
            {/* Track by Ticket Code */}
            <div className="hc-track-bar">
              <div className="hc-track-head">
                <Search size={18} />
                <div>
                  <h3>Tra cứu nhanh bằng mã Ticket</h3>
                  <p>Nhập mã ticket (VD: TK-ABC12345) để kiểm tra trạng thái xử lý ngay lập tức</p>
                </div>
              </div>
              <div className="hc-track-controls">
                <input
                  type="text"
                  placeholder="Nhập mã ticket..."
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleTrackTicket();
                  }}
                />
                <button
                  type="button"
                  className="hc-btn-primary"
                  onClick={() => handleTrackTicket()}
                  disabled={loadingTickets}
                >
                  {loadingTickets ? (
                    <RefreshCw size={16} className="hc-spin" />
                  ) : (
                    <Search size={16} />
                  )}
                  <span>Tra cứu</span>
                </button>
              </div>
              {trackingError && (
                <div className="hc-alert-error">
                  <AlertCircle size={15} />
                  <span>{trackingError}</span>
                </div>
              )}
            </div>

            {/* Tracked / Selected Ticket Detail */}
            {selectedTicket && !showChatModal && (
              <div className="hc-detail-card">
                <div className="hc-detail-top">
                  <div className="hc-detail-badges">
                    <span className="hc-ticket-code">{selectedTicket.ticketCode}</span>
                    <span
                      className="hc-status-badge"
                      style={
                        {
                          '--s-color': getStatusInfo(selectedTicket.status).color,
                        } as React.CSSProperties
                      }
                    >
                      {getStatusInfo(selectedTicket.status).label}
                    </span>
                    <span className="hc-cat-tag">
                      {getCategoryLabel(selectedTicket.category)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="hc-icon-close"
                    onClick={() => setSelectedTicket(null)}
                    aria-label="Đóng chi tiết"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                <h4>{selectedTicket.subject}</h4>
                <div className="hc-detail-meta">
                  <span>
                    <Clock size={14} /> Tạo lúc: {formatDate(selectedTicket.createdAt)}
                  </span>
                </div>
                <div className="hc-detail-desc">{selectedTicket.description}</div>

                {selectedTicket.adminResponse && (
                  <div className="hc-admin-reply">
                    <h5>Phản hồi từ Quản trị viên Skillverse:</h5>
                    <p>{selectedTicket.adminResponse}</p>
                  </div>
                )}

                <div className="hc-detail-actions">
                  <button
                    type="button"
                    className="hc-btn-primary"
                    onClick={() => handleOpenChat(selectedTicket)}
                  >
                    <MessageCircle size={16} />
                    <span>Mở hội thoại hỗ trợ</span>
                  </button>
                </div>
              </div>
            )}

            {/* User Ticket Management Dashboard */}
            {user ? (
              <div className="hc-my-tickets-panel">
                <div className="hc-panel-toolbar">
                  <div>
                    <h3>
                      <List size={19} /> Danh sách Ticket của bạn ({myTickets.length})
                    </h3>
                    <p>Quản lý tiến độ, lọc theo trạng thái và trao đổi trực tiếp với đội ngũ hỗ trợ</p>
                  </div>
                  <div className="hc-toolbar-actions">
                    <button
                      type="button"
                      className="hc-btn-secondary"
                      onClick={fetchMyTickets}
                      disabled={loadingTickets}
                    >
                      <RefreshCw size={15} className={loadingTickets ? 'hc-spin' : ''} />
                      <span>Làm mới</span>
                    </button>
                    <button
                      type="button"
                      className="hc-btn-primary"
                      onClick={() => setActiveTab('create')}
                    >
                      <PlusCircle size={15} />
                      <span>Tạo Ticket mới</span>
                    </button>
                  </div>
                </div>

                {/* Status Filter Pills */}
                <div className="hc-status-filters">
                  {STATUS_FILTERS.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      className={`hc-status-pill ${statusFilter === st.value ? 'active' : ''}`}
                      onClick={() => setStatusFilter(st.value)}
                    >
                      <span>{st.label}</span>
                      <span className="hc-pill-count">{statusCounts[st.value] || 0}</span>
                    </button>
                  ))}
                </div>

                {loadingTickets ? (
                  <div className="hc-empty-box">
                    <RefreshCw size={24} className="hc-spin" />
                    <p>Đang tải danh sách ticket...</p>
                  </div>
                ) : filteredMyTickets.length === 0 ? (
                  <div className="hc-empty-box">
                    <Ticket size={34} />
                    <h3>
                      {statusFilter === 'ALL'
                        ? 'Bạn chưa có ticket hỗ trợ nào'
                        : 'Không có ticket nào ở trạng thái này'}
                    </h3>
                    <p>Nếu cần trợ giúp, hãy tạo ticket mới để đội ngũ Skillverse hỗ trợ bạn.</p>
                    <button
                      type="button"
                      className="hc-btn-primary"
                      onClick={() => setActiveTab('create')}
                    >
                      <PlusCircle size={16} />
                      <span>Tạo Ticket đầu tiên</span>
                    </button>
                  </div>
                ) : (
                  <div className="hc-tickets-grid">
                    {filteredMyTickets.map((ticket) => {
                      const statusInfo = getStatusInfo(ticket.status);
                      const priorityInfo = getPriorityLabel(ticket.priority);
                      return (
                        <article key={ticket.id} className="hc-ticket-card">
                          <div className="hc-ticket-card-top">
                            <span className="hc-ticket-code">{ticket.ticketCode}</span>
                            <span
                              className="hc-status-badge"
                              style={{ '--s-color': statusInfo.color } as React.CSSProperties}
                            >
                              {statusInfo.label}
                            </span>
                          </div>

                          <h4 className="hc-ticket-subject">{ticket.subject}</h4>
                          <p className="hc-ticket-preview">{ticket.description}</p>

                          <div className="hc-ticket-meta">
                            <span>
                              <Clock size={13} /> {formatDate(ticket.createdAt)}
                            </span>
                            <span className="hc-cat-tag">{getCategoryLabel(ticket.category)}</span>
                            <span
                              className="hc-priority-tag"
                              style={{ color: priorityInfo.color }}
                            >
                              ● {priorityInfo.label}
                            </span>
                          </div>

                          <div className="hc-ticket-card-actions">
                            <button
                              type="button"
                              className="hc-btn-primary hc-btn-sm"
                              onClick={() => handleOpenChat(ticket)}
                            >
                              <MessageCircle size={14} />
                              <span>Mở hội thoại</span>
                            </button>
                            <button
                              type="button"
                              className="hc-btn-secondary hc-btn-sm"
                              onClick={() => setSelectedTicket(ticket)}
                            >
                              <span>Chi tiết</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="hc-login-notice">
                <Users size={22} />
                <p>
                  Đăng nhập vào tài khoản Skillverse để quản lý toàn bộ danh sách ticket của bạn,
                  hoặc sử dụng thanh <strong>Tra cứu nhanh bằng mã Ticket</strong> ở phía trên.
                </p>
              </div>
            )}
          </section>
        )}

        {/* ==============================================================
            DIRECT CONTACT SECTION
           ============================================================== */}
        <section className="hc-contact-section">
          <div className="hc-contact-head">
            <h2>Liên hệ trực tiếp đội ngũ Skillverse</h2>
            <p>Các kênh tiếp nhận hỗ trợ kỹ thuật, hợp tác doanh nghiệp và pháp lý chính thức</p>
          </div>

          <div className="hc-contact-grid">
            <a href="mailto:tranxuantin1234@gmail.com" className="hc-contact-card">
              <div className="hc-contact-icon">
                <Mail size={20} />
              </div>
              <div>
                <span className="hc-contact-label">Email hỗ trợ kỹ thuật &amp; tài khoản</span>
                <strong>tranxuantin1234@gmail.com</strong>
              </div>
            </a>

            <a href="mailto:skillverse.contact@gmail.com" className="hc-contact-card">
              <div className="hc-contact-icon">
                <Mail size={20} />
              </div>
              <div>
                <span className="hc-contact-label">Email hợp tác doanh nghiệp &amp; pháp lý</span>
                <strong>skillverse.contact@gmail.com</strong>
              </div>
            </a>

            <a href="tel:0931430662" className="hc-contact-card">
              <div className="hc-contact-icon">
                <Phone size={20} />
              </div>
              <div>
                <span className="hc-contact-label">Hotline hỗ trợ</span>
                <strong>0931 430 662</strong>
              </div>
            </a>

            <div className="hc-contact-card">
              <div className="hc-contact-icon">
                <MapPin size={20} />
              </div>
              <div>
                <span className="hc-contact-label">Địa chỉ vận hành</span>
                <strong>
                  Lô E2a-7, Đường D1, Phường Long Thạnh Mỹ, TP. Thủ Đức, TP. Hồ Chí Minh
                </strong>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* LIVE SUPPORT CHAT MODAL */}
      <AnimatePresence>
        {showChatModal && selectedTicket && (
          <motion.div
            className="hc-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowChatModal(false)}
          >
            <motion.div
              className="hc-modal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="hc-modal-header">
                <div className="hc-modal-title">
                  <MessageCircle size={20} />
                  <div>
                    <span className="hc-ticket-code">{selectedTicket.ticketCode}</span>
                    <h4>{selectedTicket.subject}</h4>
                  </div>
                </div>
                <div className="hc-modal-header-right">
                  <span
                    className="hc-status-badge"
                    style={
                      {
                        '--s-color': getStatusInfo(selectedTicket.status).color,
                      } as React.CSSProperties
                    }
                  >
                    {getStatusInfo(selectedTicket.status).label}
                  </span>
                  <button
                    type="button"
                    className="hc-icon-close"
                    onClick={() => setShowChatModal(false)}
                    aria-label="Đóng hội thoại"
                  >
                    <XCircle size={22} />
                  </button>
                </div>
              </div>

              <div className="hc-modal-body">
                <div className="hc-modal-meta">
                  <span>
                    <Clock size={14} /> {formatDate(selectedTicket.createdAt)}
                  </span>
                  <span className="hc-cat-tag">{getCategoryLabel(selectedTicket.category)}</span>
                </div>

                <div className="hc-modal-original">
                  <label>Nội dung ban đầu:</label>
                  <p>{selectedTicket.description}</p>
                </div>

                <div className="hc-chat-messages">
                  {messages.length === 0 ? (
                    <div className="hc-chat-empty">
                      <MessageCircle size={28} />
                      <p>Chưa có tin nhắn nào. Gửi tin nhắn để trao đổi với bộ phận hỗ trợ.</p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`hc-chat-msg ${msg.senderType.toLowerCase()}`}
                      >
                        <div className="hc-chat-bubble">{msg.content}</div>
                        <div className="hc-chat-meta">
                          <span>{msg.senderName}</span>
                          <span>{formatDate(msg.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="hc-modal-footer">
                {selectedTicket.status === 'CLOSED' ? (
                  <div className="hc-chat-closed">
                    <XCircle size={17} />
                    <span>Ticket đã đóng. Không thể gửi thêm tin nhắn.</span>
                  </div>
                ) : (
                  <>
                    <textarea
                      placeholder="Nhập tin nhắn của bạn... (Nhấn Enter để gửi)"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="hc-btn-primary hc-send-btn"
                      onClick={handleSendMessage}
                      disabled={sendingMessage || !newMessage.trim()}
                      aria-label="Gửi tin nhắn"
                    >
                      <Send size={18} />
                    </button>
                  </>
                )}
              </div>

              {selectedTicket.status !== 'CLOSED' && (
                <div className="hc-modal-bottom-bar">
                  <button
                    type="button"
                    className="hc-close-ticket-btn"
                    onClick={handleCloseTicket}
                  >
                    <XCircle size={15} />
                    <span>Đóng ticket này</span>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HelpCenter;

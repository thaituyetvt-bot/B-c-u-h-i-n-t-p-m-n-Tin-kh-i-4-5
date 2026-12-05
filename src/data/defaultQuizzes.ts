import { QuizSet } from '../types';

export const DEFAULT_QUIZZES: QuizSet[] = [
  {
    id: 'quiz-tieu-hoc-scratch-may-tinh',
    title: 'Làm quen máy tính & Lập trình Scratch cơ bản',
    description:
      'Bộ câu hỏi giúp học sinh Tiểu học nhận diện các bộ phận máy tính, quản lý thư mục, an toàn trên Internet và làm quen các khối lệnh Scratch.',
    gradeBand: 'tieu_hoc',
    gradeLabel: 'Khối 3–5',
    mainTopic: 'Máy tính & Scratch',
    isBuiltIn: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
    questions: [
      {
        id: 'th-q1',
        type: 'multiple_choice',
        prompt:
          'Quan sát hình minh họa bộ máy tính để bàn dưới đây. Bộ phận nào đóng vai trò hiển thị hình ảnh và kết quả làm việc của máy tính cho người dùng xem?',
        topic: 'Phần cứng máy tính',
        level: 'Nhận biết',
        imageUrl: '/src/assets/images/quiz_hardware_basics_1796441076280.jpg',
        options: [
          'Màn hình máy tính',
          'Chuột máy tính',
          'Bàn phím',
          'Loa ngoài',
        ],
        correctIndex: 0,
        explanation:
          'Màn hình là thiết bị ra giúp hiển thị chữ, hình ảnh và giao diện phần mềm cho người sử dụng quan sát.',
      },
      {
        id: 'th-q2',
        type: 'multiple_choice',
        prompt: 'Trong các thiết bị sau, thiết bị nào dùng để đưa thông tin (văn bản, con số) vào máy tính?',
        topic: 'Phần cứng máy tính',
        level: 'Nhận biết',
        options: ['Máy in', 'Bàn phím', 'Loa', 'Màn hình'],
        correctIndex: 1,
        explanation:
          'Bàn phím là thiết bị vào cơ bản giúp em gõ chữ cái, con số và ký hiệu vào máy tính.',
      },
      {
        id: 'th-q3',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Một thư mục trên máy tính có thể chứa đồng thời nhiều tệp tin và nhiều thư mục con khác bên trong.',
        topic: 'Tệp & Thư mục',
        level: 'Nhận biết',
        options: ['Đúng', 'Sai'],
        correctIndex: 0,
        explanation:
          'Đúng. Thư mục hoạt động giống như chiếc ngăn kéo phân loại tài liệu, có thể chứa cả tệp tin lẫn các thư mục con.',
      },
      {
        id: 'th-q4',
        type: 'multiple_choice',
        prompt:
          'Trong phần mềm lập trình trực quan Scratch, khối lệnh nào thường được đặt ở đầu kịch bản để nhân vật bắt đầu chạy khi nhấn lá cờ xanh?',
        topic: 'Lập trình Scratch',
        level: 'Nhận biết',
        options: [
          'Khi bấm vào lá cờ xanh (when green flag clicked)',
          'Di chuyển 10 bước (move 10 steps)',
          'Đợi 1 giây (wait 1 seconds)',
          'Phát âm thanh (play sound)',
        ],
        correctIndex: 0,
        explanation:
          'Khối sự kiện "Khi bấm vào lá cờ xanh" kích hoạt toàn bộ chuỗi lệnh gắn bên dưới nó khi người dùng bắt đầu chương trình.',
      },
      {
        id: 'th-q5',
        type: 'multiple_choice',
        prompt:
          'Đọc đoạn lệnh Scratch mô tả dưới đây. Khi nhấn lá cờ xanh, chú mèo sẽ đi được tổng cộng bao nhiêu bước?',
        topic: 'Lập trình Scratch',
        level: 'Vận dụng',
        codeLanguage: 'Scratch',
        codeSnippet: `Khi bấm vào ⚑ (lá cờ xanh)
Lặp lại 4 lần:
    Di chuyển 15 bước
    Đợi 0.5 giây`,
        options: ['15 bước', '45 bước', '60 bước', '75 bước'],
        correctIndex: 2,
        explanation:
          'Vòng lặp thực hiện 4 lần, mỗi lần di chuyển 15 bước nên tổng quãng đường là 4 × 15 = 60 bước.',
      },
      {
        id: 'th-q6',
        type: 'short_answer',
        prompt:
          'Trong hệ điều hành Windows, tổ hợp phím tắt nào dùng để SAO CHÉP (Copy) tệp hoặc đoạn văn bản đã chọn? (Viết dạng Ctrl + ...)',
        topic: 'Tệp & Thư mục',
        level: 'Thông hiểu',
        acceptedAnswers: ['Ctrl + C', 'Ctrl+C', 'Control + C'],
        explanation:
          'Tổ hợp phím Ctrl + C dùng để sao chép (Copy), còn Ctrl + V dùng để dán (Paste).',
      },
      {
        id: 'th-q7',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Em có thể chia sẻ mật khẩu tài khoản học tập của mình cho bạn bè quen qua trò chơi trực tuyến để nhờ bạn làm bài hộ.',
        topic: 'An toàn Internet',
        level: 'Thông hiểu',
        options: ['Đúng', 'Sai'],
        correctIndex: 1,
        explanation:
          'Sai. Mật khẩu là thông tin cá nhân bí mật, tuyệt đối không chia sẻ cho người lạ hoặc bạn bè qua mạng để tránh mất tài khoản.',
      },
      {
        id: 'th-q8',
        type: 'multiple_choice',
        prompt:
          'Khi nhân vật Scratch đi chạm vào cạnh sân khấu và em muốn nhân vật bật ngược lại mà không bị lộn ngược đầu, em cần kết hợp khối "Nếu chạm cạnh, bật lại" với kiểu xoay nào?',
        topic: 'Lập trình Scratch',
        level: 'Vận dụng',
        options: [
          'Trái - Phải (left-right)',
          'Xoay tròn (all around)',
          'Không xoay (don’t rotate)',
          'Lộn ngược (flip)',
        ],
        correctIndex: 0,
        explanation:
          'Đặt kiểu xoay Trái - Phải (left-right) giúp nhân vật quay đầu sang hướng ngược lại mà vẫn giữ tư thế đứng thẳng.',
      },
      {
        id: 'th-q9',
        type: 'short_answer',
        prompt:
          'Khu vực sân khấu trong Scratch sử dụng hệ tọa độ (x, y). Tâm của sân khấu có tọa độ x bằng bao nhiêu? (Nhập một số)',
        topic: 'Lập trình Scratch',
        level: 'Thông hiểu',
        acceptedAnswers: ['0'],
        explanation:
          'Tâm sân khấu Scratch nằm chính giữa với tọa độ (x = 0, y = 0).',
      },
      {
        id: 'th-q10',
        type: 'multiple_choice',
        prompt:
          'Khi nhận được một tin nhắn từ người lạ trên mạng yêu cầu gửi ảnh gia đình và địa chỉ nhà để nhận quà, em nên làm gì?',
        topic: 'An toàn Internet',
        level: 'Thông hiểu',
        options: [
          'Không trả lời, không bấm vào liên kết và báo ngay cho bố mẹ hoặc thầy cô',
          'Gửi địa chỉ trường học thay cho địa chỉ nhà',
          'Trả lời hỏi thăm xem quà là gì rồi mới quyết định',
          'Chia sẻ tin nhắn đó cho các bạn cùng lớp bấm thử',
        ],
        correctIndex: 0,
        explanation:
          'Tuyệt đối không cung cấp thông tin cá nhân cho người lạ trên Internet và cần thông báo ngay cho người lớn đáng tin cậy.',
      },
    ],
  },
  {
    id: 'quiz-thcs-antoan-thuattoan',
    title: 'An toàn thông tin, Bảng tính & Thuật toán',
    description:
      'Hệ thống câu hỏi trọng tâm cấp THCS về bảo mật thông tin số, tư duy thuật toán qua lưu đồ, hàm bảng tính và lập trình cơ bản.',
    gradeBand: 'thcs',
    gradeLabel: 'Khối 6–9',
    mainTopic: 'An toàn số & Thuật toán',
    isBuiltIn: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
    questions: [
      {
        id: 'thcs-q1',
        type: 'multiple_choice',
        prompt:
          'Quan sát lưu đồ thuật toán sau. Điều kiện trong hình thoi kiểm tra COUNTER >= 10. Nếu COUNTER ban đầu bằng 7 và mỗi bước tăng thêm 1, vòng lặp dừng lại khi COUNTER đạt giá trị nào?',
        topic: 'Thuật toán & Lưu đồ',
        level: 'Vận dụng',
        imageUrl: '/src/assets/images/quiz_flowchart_logic_1796441076411.jpg',
        options: ['9', '10', '11', '8'],
        correctIndex: 1,
        explanation:
          'Ở giá trị 7 -> 8 -> 9 điều kiện COUNTER >= 10 vẫn sai (NO) nên lặp tiếp. Khi tăng lên 10, điều kiện COUNTER >= 10 đúng (YES) và kết thúc.',
      },
      {
        id: 'thcs-q2',
        type: 'multiple_choice',
        prompt:
          'Hình thức lừa đảo giả mạo email hoặc trang web ngân hàng, cơ quan uy tín nhằm đánh cắp mật khẩu và mã OTP được gọi là gì?',
        topic: 'An toàn thông tin',
        level: 'Nhận biết',
        options: ['Phishing (Lừa đảo trực tuyến)', 'Defragmentation', 'Compression', 'Indexing'],
        correctIndex: 0,
        explanation:
          'Phishing là kỹ thuật giả mạo tổ chức tin cậy qua email, tin nhắn hoặc website giả để lừa người dùng cung cấp thông tin nhạy cảm.',
      },
      {
        id: 'thcs-q3',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Bật xác thực hai yếu tố (2FA) giúp tăng đáng kể mức độ an toàn cho tài khoản ngay cả khi mật khẩu vô tình bị lộ.',
        topic: 'An toàn thông tin',
        level: 'Thông hiểu',
        options: ['Đúng', 'Sai'],
        correctIndex: 0,
        explanation:
          'Đúng. Xác thực hai yếu tố yêu cầu thêm mã OTP hoặc ứng dụng xác thực ngoài mật khẩu, ngăn chặn truy cập trái phép.',
      },
      {
        id: 'thcs-q4',
        type: 'multiple_choice',
        prompt:
          'Trong phần mềm bảng tính (Excel / Google Sheets), công thức nào sau đây tính trung bình cộng các ô từ B2 đến B6?',
        topic: 'Bảng tính điện tử',
        level: 'Nhận biết',
        options: [
          '=AVERAGE(B2:B6)',
          '=SUM(B2:B6)',
          '=MAX(B2:B6)',
          '=COUNT(B2:B6)',
        ],
        correctIndex: 0,
        explanation:
          'Hàm AVERAGE(vùng dữ liệu) tính giá trị trung bình cộng, SUM tính tổng, MAX tìm giá trị lớn nhất và COUNT đếm số ô chứa số.',
      },
      {
        id: 'thcs-q5',
        type: 'short_answer',
        prompt:
          'Cho các ô A1 = 8, A2 = 12, A3 = 10. Kết quả của công thức =SUM(A1:A3)/3 là bao nhiêu? (Nhập số)',
        topic: 'Bảng tính điện tử',
        level: 'Vận dụng',
        acceptedAnswers: ['10'],
        explanation:
          'SUM(A1:A3) = 8 + 12 + 10 = 30. Chia cho 3 thu được kết quả là 10.',
      },
      {
        id: 'thcs-q6',
        type: 'multiple_choice',
        prompt:
          'Trong thuật toán tìm kiếm nhị phân (Binary Search) trên một danh sách gồm 16 phần tử đã sắp xếp tăng dần, cần tối đa bao nhiêu bước so sánh để chắc chắn tìm thấy hoặc kết luận không có phần tử cần tìm?',
        topic: 'Thuật toán & Lưu đồ',
        level: 'Vận dụng',
        options: ['4 bước', '5 bước', '8 bước', '16 bước'],
        correctIndex: 1,
        explanation:
          'Sau mỗi bước kiểm tra phần tử giữa, phạm vi tìm kiếm giảm đi một nửa: 16 -> 8 -> 4 -> 2 -> 1 (tối đa khoảng ⌈log₂(16)⌉ + 1 = 5 bước so sánh).',
      },
      {
        id: 'thcs-q7',
        type: 'multiple_choice',
        prompt: 'Đoạn mã Python sau đây in ra kết quả nào trên màn hình?',
        topic: 'Lập trình cơ bản',
        level: 'Thông hiểu',
        codeLanguage: 'Python',
        codeSnippet: `tong = 0
for i in range(1, 6):
    if i % 2 == 0:
        tong = tong + i
print(tong)`,
        options: ['6', '9', '15', '4'],
        correctIndex: 0,
        explanation:
          'range(1, 6) duyệt các số 1, 2, 3, 4, 5. Các số chẵn (i % 2 == 0) là 2 và 4. Tổng bằng 2 + 4 = 6.',
      },
      {
        id: 'thcs-q8',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Thuật toán sắp xếp nổi bọt (Bubble Sort) chỉ hoạt động được với dữ liệu kiểu chữ, không thể sắp xếp dãy số nguyên.',
        topic: 'Thuật toán & Lưu đồ',
        level: 'Thông hiểu',
        options: ['Đúng', 'Sai'],
        correctIndex: 1,
        explanation:
          'Sai. Bubble Sort so sánh và hoán đổi các cặp phần tử liền kề, hoạt động rất phổ biến với cả số nguyên, số thực và chuỗi ký tự.',
      },
      {
        id: 'thcs-q9',
        type: 'short_answer',
        prompt:
          'Trong lưu đồ thuật toán chuẩn, hình thoi được dùng để biểu diễn thao tác nào? (Nhập 1-2 từ, ví dụ: Rẽ nhánh / Điều kiện / Kiểm tra)',
        topic: 'Thuật toán & Lưu đồ',
        level: 'Nhận biết',
        acceptedAnswers: ['Điều kiện', 'Rẽ nhánh', 'Kiểm tra', 'Kiểm tra điều kiện', 'So sánh'],
        explanation:
          'Hình thoi biểu diễn bước kiểm tra điều kiện (rẽ nhánh Đúng/Sai), hình chữ nhật biểu diễn bước xử lý tính toán.',
      },
      {
        id: 'thcs-q10',
        type: 'multiple_choice',
        prompt:
          'Quy tắc nào sau đây giúp tạo một mật khẩu mạnh và an toàn cho tài khoản trực tuyến?',
        topic: 'An toàn thông tin',
        level: 'Thông hiểu',
        options: [
          'Dài từ 12 ký tự trở lên, kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt',
          'Dùng ngày tháng năm sinh để dễ nhớ',
          'Sử dụng chung một mật khẩu cho tất cả các trang web',
          'Đặt tên lớp học kèm số thứ tự trong danh sách',
        ],
        correctIndex: 0,
        explanation:
          'Mật khẩu mạnh cần đủ dài, có độ phức tạp cao, không chứa thông tin cá nhân dễ đoán và không dùng lại cho nhiều dịch vụ.',
      },
    ],
  },
  {
    id: 'quiz-thpt-mang-ai-csdl',
    title: 'Mạng máy tính, Cơ sở dữ liệu & Trí tuệ nhân tạo',
    description:
      'Ôn tập chuyên sâu chương trình THPT: mô hình mạng máy tính, giao thức truyền tin, truy vấn SQL, lập trình Python và nền tảng Trí tuệ nhân tạo (AI).',
    gradeBand: 'thpt',
    gradeLabel: 'Khối 10–12',
    mainTopic: 'Mạng, CSDL & AI',
    isBuiltIn: true,
    updatedAt: '2026-12-01T08:00:00.000Z',
    questions: [
      {
        id: 'thpt-q1',
        type: 'multiple_choice',
        prompt:
          'Quan sát sơ đồ kết nối mạng hình sao (Star Topology) dưới đây. Khi thiết bị trung tâm (Switch/Router) gặp sự cố ngừng hoạt động, điều gì sẽ xảy ra với toàn hệ thống mạng?',
        topic: 'Mạng máy tính',
        level: 'Thông hiểu',
        imageUrl: '/src/assets/images/quiz_network_star_1796441076456.jpg',
        options: [
          'Các thiết bị đầu cuối mất kết nối với nhau qua mạng cục bộ',
          'Các máy tính tự động nối trực tiếp với nhau không cần trung tâm',
          'Chỉ máy chủ ngừng hoạt động, các máy trạm vẫn trao đổi dữ liệu bình thường',
          'Tốc độ truyền tin tăng gấp đôi do giảm tải',
        ],
        correctIndex: 0,
        explanation:
          'Trong mạng hình sao, mọi gói tin đều đi qua nút trung tâm (Switch/Router). Nếu nút trung tâm hỏng, toàn bộ liên lạc trong nhánh mạng bị gián đoạn.',
      },
      {
        id: 'thpt-q2',
        type: 'multiple_choice',
        prompt:
          'Giao thức nào chịu trách nhiệm phân giải tên miền dễ nhớ (ví dụ: google.com) thành địa chỉ IP số tương ứng trên Internet?',
        topic: 'Mạng máy tính',
        level: 'Nhận biết',
        options: ['DNS', 'HTTP', 'SMTP', 'FTP'],
        correctIndex: 0,
        explanation:
          'DNS (Domain Name System) dịch tên miền sang địa chỉ IP; HTTP truyền tải web; SMTP gửi email; FTP truyền tệp tin.',
      },
      {
        id: 'thpt-q3',
        type: 'multiple_choice',
        prompt:
          'Trong học máy (Machine Learning) — một nhánh cốt lõi của Trí tuệ nhân tạo, bài toán dự đoán điểm thi dựa trên dữ liệu đã có nhãn điểm của các khóa trước thuộc loại học nào?',
        topic: 'Trí tuệ nhân tạo (AI)',
        level: 'Thông hiểu',
        options: [
          'Học có giám sát (Supervised Learning)',
          'Học không giám sát (Unsupervised Learning)',
          'Học tăng cường (Reinforcement Learning)',
          'Mã hóa đối xứng (Symmetric Encryption)',
        ],
        correctIndex: 0,
        explanation:
          'Học có giám sát sử dụng tập dữ liệu huấn luyện có gắn nhãn đầu ra rõ ràng để mô hình học cách dự đoán cho dữ liệu mới.',
      },
      {
        id: 'thpt-q4',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Giao thức HTTPS bổ sung lớp mã hóa TLS/SSL so với HTTP nhằm bảo vệ dữ liệu truyền giữa trình duyệt và máy chủ khỏi bị nghe lén.',
        topic: 'Mạng máy tính',
        level: 'Nhận biết',
        options: ['Đúng', 'Sai'],
        correctIndex: 0,
        explanation:
          'Đúng. HTTPS sử dụng TLS/SSL để mã hóa nội dung giao tiếp và xác thực danh tính máy chủ web.',
      },
      {
        id: 'thpt-q5',
        type: 'multiple_choice',
        prompt:
          'Cho bảng HocSinh(MaHS, HoTen, Lop, DiemTB). Câu lệnh SQL nào trả về danh sách học sinh lớp "12A1" có DiemTB từ 8.0 trở lên, sắp xếp giảm dần theo DiemTB?',
        topic: 'Cơ sở dữ liệu & SQL',
        level: 'Vận dụng',
        codeLanguage: 'SQL',
        codeSnippet: `-- Bảng: HocSinh(MaHS, HoTen, Lop, DiemTB)`,
        options: [
          'SELECT * FROM HocSinh WHERE Lop = \'12A1\' AND DiemTB >= 8.0 ORDER BY DiemTB DESC;',
          'SELECT * FROM HocSinh WHERE Lop = \'12A1\' OR DiemTB >= 8.0 ORDER BY DiemTB ASC;',
          'GET * FROM HocSinh WHERE Lop = \'12A1\' AND DiemTB >= 8.0;',
          'SELECT * FROM HocSinh GROUP BY Lop = \'12A1\' HAVING DiemTB >= 8.0;',
        ],
        correctIndex: 0,
        explanation:
          'Cần dùng WHERE kết hợp AND cho hai điều kiện và ORDER BY DiemTB DESC để sắp xếp giảm dần.',
      },
      {
        id: 'thpt-q6',
        type: 'short_answer',
        prompt:
          'Trong mô hình cơ sở dữ liệu quan hệ, thuộc tính (hoặc nhóm thuộc tính) dùng để xác định duy nhất mỗi bản ghi trong một bảng được gọi là gì? (Nhập 2 từ tiếng Việt)',
        topic: 'Cơ sở dữ liệu & SQL',
        level: 'Nhận biết',
        acceptedAnswers: ['Khóa chính', 'Khoá chính', 'Primary Key'],
        explanation:
          'Khóa chính (Primary Key) không được chứa giá trị NULL và phải duy nhất trên từng hàng dữ liệu.',
      },
      {
        id: 'thpt-q7',
        type: 'multiple_choice',
        prompt:
          'Kết quả đầu ra của đoạn chương trình Python sử dụng hàm đệ quy dưới đây là gì?',
        topic: 'Lập trình Python',
        level: 'Vận dụng',
        codeLanguage: 'Python',
        codeSnippet: `def calc(n):
    if n <= 1:
        return 1
    return n + calc(n - 1)

print(calc(4))`,
        options: ['10', '24', '9', '6'],
        correctIndex: 0,
        explanation:
          'calc(4) = 4 + calc(3) = 4 + 3 + calc(2) = 4 + 3 + 2 + calc(1) = 4 + 3 + 2 + 1 = 10.',
      },
      {
        id: 'thpt-q8',
        type: 'true_false',
        prompt:
          'Đúng hay Sai: Địa chỉ IPv4 tiêu chuẩn có độ dài 32 bit, thường viết dưới dạng 4 cụm số thập phân phân tách bởi dấu chấm (ví dụ: 192.168.1.1).',
        topic: 'Mạng máy tính',
        level: 'Nhận biết',
        options: ['Đúng', 'Sai'],
        correctIndex: 0,
        explanation:
          'Đúng. Mỗi octet trong địa chỉ IPv4 gồm 8 bit (tổng 4 × 8 = 32 bit), nhận giá trị từ 0 đến 255.',
      },
      {
        id: 'thpt-q9',
        type: 'short_answer',
        prompt:
          'Trong biểu diễn dữ liệu nhị phân, số thập phân 13 được viết ở hệ nhị phân là bao nhiêu? (Nhập chuỗi bit 0 và 1)',
        topic: 'Lập trình Python',
        level: 'Thông hiểu',
        acceptedAnswers: ['1101', '01101'],
        explanation:
          '13 = 8 + 4 + 0 + 1 = 1×2³ + 1×2² + 0×2¹ + 1×2⁰, tương ứng với chuỗi nhị phân 1101.',
      },
      {
        id: 'thpt-q10',
        type: 'multiple_choice',
        prompt:
          'Khi ứng dụng Trí tuệ nhân tạo (AI) tạo sinh trong học tập và nghiên cứu, nguyên tắc đạo đức và học thuật quan trọng nhất học sinh cần tuân thủ là gì?',
        topic: 'Trí tuệ nhân tạo (AI)',
        level: 'Thông hiểu',
        options: [
          'Kiểm chứng lại tính chính xác của thông tin, tôn trọng bản quyền và minh bạch khi trích dẫn hỗ trợ từ AI',
          'Sao chép nguyên văn câu trả lời của AI để nộp bài mà không cần đọc lại',
          'Nhập toàn bộ thông tin mật và hồ sơ cá nhân của người khác vào công cụ AI công cộng',
          'Coi mọi thông tin do AI tạo ra đều chính xác tuyệt đối 100%',
        ],
        correctIndex: 0,
        explanation:
          'AI có thể tạo thông tin sai lệch (ảo giác). Người học cần kiểm chứng nguồn tin, bảo vệ dữ liệu riêng tư và trung thực học thuật.',
      },
    ],
  },
];

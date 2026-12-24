// Dữ liệu hệ cơ quan, chế độ xem nhanh, mô tả giải phẫu thuần Việt và bộ nạp dữ liệu 3D

export const HE_CO_QUAN = [
  {
    id: 'skeletal',
    name: 'Hệ xương',
    short: 'Xương',
    color: '#d8c59a',
    depth: 0,
    description:
      'Xương tạo nên khung nâng đỡ cho toàn bộ cơ thể, bảo vệ các cơ quan quan trọng và là điểm bám cho hệ cơ. Mô tủy bên trong còn dự trữ khoáng chất và tạo tế bào máu.',
    material: {
      color: '#d6c8a8',
      roughness: 0.7,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0.18,
      sheenColor: '#fff4dc',
      jitter: 0.05,
    },
  },
  {
    id: 'connective',
    name: 'Mô liên kết & sụn',
    short: 'Sụn & dây chằng',
    color: '#88b8ac',
    depth: 0.1,
    description:
      'Sụn, dây chằng và các mô liên kết đảm nhiệm vai trò nâng đỡ, kết nối và ngăn cách các cấu trúc giải phẫu. Chúng giúp ổn định khớp và phân bổ lực cơ học.',
    material: {
      color: '#b9d1c9',
      roughness: 0.55,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0.2,
      sheenColor: '#e8fff8',
      jitter: 0.06,
    },
  },
  {
    id: 'cardiac',
    name: 'Tim',
    short: 'Tim',
    color: '#d45a52',
    depth: 0.2,
    description:
      'Tim là khối cơ rỗng gồm bốn buồng hoạt động như một máy bơm bền bỉ. Hệ thống van tim điều hướng dòng máu đi một chiều qua vòng tuần hoàn phổi và vòng tuần hoàn lớn.',
    material: {
      color: '#b8483f',
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.3,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.07,
    },
  },
  {
    id: 'nervous',
    name: 'Hệ thần kinh',
    short: 'Thần kinh',
    color: '#d9a938',
    depth: 0.25,
    description:
      'Não bộ, tủy sống và các dây thần kinh ngoại biên tiếp nhận, dẫn truyền và xử lý tín hiệu. Hệ này chi phối cảm giác, vận động, phối hợp và điều hòa tự động các chức năng sống.',
    material: {
      color: '#e5bd5b',
      roughness: 0.5,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0.25,
      sheenColor: '#fff2c4',
      jitter: 0.07,
    },
  },
  {
    id: 'sensory',
    name: 'Cơ quan giác quan',
    short: 'Giác quan',
    color: '#6ca9bf',
    depth: 0.3,
    description:
      'Các cấu trúc này đảm nhận giác quan đặc biệt như thị giác, thính giác và thăng bằng. Các mô chuyên biệt tiếp nhận kích thích và phối hợp cùng hệ thần kinh truyền tải thông tin.',
    material: {
      color: '#9cc3d3',
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.06,
    },
  },
  {
    id: 'endocrine',
    name: 'Hệ nội tiết',
    short: 'Tuyến nội tiết',
    color: '#d98c86',
    depth: 0.3,
    description:
      'Các tuyến nội tiết tiết nội tiết tố (hormone) trực tiếp vào máu để điều phối quá trình chuyển hóa, tăng trưởng, đáp ứng căng thẳng và sinh sản.',
    material: {
      color: '#d59c98',
      roughness: 0.48,
      metalness: 0.02,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.07,
    },
  },
  {
    id: 'lymphatic',
    name: 'Hệ bạch huyết',
    short: 'Bạch huyết',
    color: '#73a862',
    depth: 0.35,
    description:
      'Mạch bạch huyết thu hồi dịch mô dư thừa trở về vòng tuần hoàn. Hạch bạch huyết và các cơ quan dạng bạch huyết giữ vai trò giám sát và đáp ứng miễn dịch.',
    material: {
      color: '#88b27a',
      roughness: 0.5,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.07,
    },
  },
  {
    id: 'urinary',
    name: 'Hệ tiết niệu',
    short: 'Tiết niệu',
    color: '#c46c4e',
    depth: 0.4,
    description:
      'Thận lọc máu, cân bằng nước, điện giải và thăng bằng toan–kiềm. Nước tiểu theo niệu quản xuống dự trữ tại bàng quang rồi bài xuất ra ngoài qua niệu đạo.',
    material: {
      color: '#b96d52',
      roughness: 0.45,
      metalness: 0.02,
      clearcoat: 0.3,
      clearcoatRoughness: 0.35,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.07,
    },
  },
  {
    id: 'reproductive',
    name: 'Hệ sinh dục',
    short: 'Sinh dục',
    color: '#b88c7a',
    depth: 0.4,
    description:
      'Các cấu trúc sinh dục nam tham gia vào quá trình sinh tinh, trưởng thành và vận chuyển tinh trùng cũng như tổng hợp nội tiết tố sinh dục nam.',
    material: {
      color: '#c39d8d',
      roughness: 0.5,
      metalness: 0.02,
      clearcoat: 0.2,
      clearcoatRoughness: 0.35,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.07,
    },
  },
  {
    id: 'respiratory',
    name: 'Hệ hô hấp',
    short: 'Hô hấp',
    color: '#d48794',
    depth: 0.45,
    description:
      'Đường dẫn khí đưa không khí vào phổi, nơi oxy và khí cacbonic trao đổi giữa phế nang và máu. Động tác hít thở diễn ra nhờ sự thay đổi áp suất do các cơ hô hấp tạo ra.',
    material: {
      color: '#cf929c',
      roughness: 0.5,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0.2,
      sheenColor: '#ffd9df',
      jitter: 0.08,
    },
  },
  {
    id: 'digestive',
    name: 'Hệ tiêu hóa',
    short: 'Tiêu hóa',
    color: '#c98a55',
    depth: 0.5,
    description:
      'Ống tiêu hóa nghiền nhỏ thức ăn, hấp thu dưỡng chất cùng nước và đẩy chất cặn bã ra ngoài. Các tuyến phụ trợ tiết dịch mật và men tiêu hóa hỗ trợ phân giải.',
    material: {
      color: '#c48c5e',
      roughness: 0.4,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.08,
    },
  },
  {
    id: 'arterial',
    name: 'Hệ động mạch',
    short: 'Động mạch',
    color: '#dc4b40',
    depth: 0.6,
    description:
      'Tim bơm máu đi khắp hệ tuần hoàn. Động mạch dẫn máu rời khỏi tim đến nuôi dưỡng các mô, hoặc dẫn máu lên phổi trao đổi khí trong vòng tuần hoàn phổi.',
    material: {
      color: '#d0463c',
      roughness: 0.35,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.06,
    },
  },
  {
    id: 'venous',
    name: 'Hệ tĩnh mạch',
    short: 'Tĩnh mạch',
    color: '#4c79bd',
    depth: 0.65,
    description:
      'Tĩnh mạch đưa máu từ các cơ quan trở về tim. Mạng lưới nông và sâu thu gom máu từ mô; riêng tĩnh mạch phổi đưa máu giàu oxy từ phổi về tim trái.',
    material: {
      color: '#4d74b1',
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      sheen: 0,
      sheenColor: '#ffffff',
      jitter: 0.06,
    },
  },
  {
    id: 'muscular',
    name: 'Hệ cơ',
    short: 'Hệ cơ',
    color: '#b84b42',
    depth: 0.85,
    description:
      'Cơ vân tạo ra chuyển động bằng cách co rút và kéo các điểm bám trên xương. Kết hợp cùng gân, hệ cơ giúp vận động khớp, giữ tư thế và sinh nhiệt cho cơ thể.',
    material: {
      color: '#a13f37',
      roughness: 0.46,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.32,
      sheen: 0.15,
      sheenColor: '#ffb0a0',
      jitter: 0.09,
    },
  },
  {
    id: 'integumentary',
    name: 'Bề mặt cơ thể',
    short: 'Da',
    color: '#cfa387',
    depth: 1,
    description:
      'Bề mặt cơ thể tạo mốc định vị giải phẫu bên ngoài. Hệ da hình thành hàng rào bảo vệ, tiếp nhận xúc giác và tham gia điều hòa thân nhiệt.',
    material: {
      color: '#d7ae93',
      roughness: 0.55,
      metalness: 0.02,
      clearcoat: 0,
      clearcoatRoughness: 0.35,
      sheen: 0.3,
      sheenColor: '#ffe3d2',
      jitter: 0.02,
    },
  },
];

export const BAN_DO_HE = new Map(HE_CO_QUAN.map((h) => [h.id, h]));
export const TAT_CA_HE = HE_CO_QUAN.map((h) => h.id);

export const THU_TU_HIEN_THI_HE = [
  'skeletal',
  'muscular',
  'cardiac',
  'arterial',
  'venous',
  'nervous',
  'sensory',
  'respiratory',
  'digestive',
  'urinary',
  'reproductive',
  'endocrine',
  'lymphatic',
  'connective',
  'integumentary',
];

export function layHeCoQuan(id) {
  const he = BAN_DO_HE.get(id);
  if (!he) throw new Error(`Không xác định được hệ cơ quan: ${id}`);
  return he;
}

export function layDoSauHe(id) {
  return BAN_DO_HE.get(id)?.depth ?? 0.5;
}

// 6 chế độ xem nhanh
export const CHE_DO_NHANH = [
  {
    id: 'all',
    name: 'Toàn cơ thể',
    caption: 'Tất cả 15 hệ cơ quan',
    systems: TAT_CA_HE,
  },
  {
    id: 'skeleton',
    name: 'Bộ xương',
    caption: 'Khung xương & sụn khớp',
    systems: ['skeletal', 'connective'],
  },
  {
    id: 'muscles',
    name: 'Hệ cơ xương',
    caption: 'Vận động & nâng đỡ',
    systems: ['muscular', 'skeletal', 'connective'],
  },
  {
    id: 'organs',
    name: 'Nội tạng',
    caption: 'Các tạng trong lồng ngực & ổ bụng',
    systems: [
      'cardiac',
      'respiratory',
      'digestive',
      'urinary',
      'endocrine',
      'reproductive',
      'lymphatic',
    ],
  },
  {
    id: 'vessels',
    name: 'Tuần hoàn',
    caption: 'Tim, động mạch & tĩnh mạch',
    systems: ['cardiac', 'arterial', 'venous'],
  },
  {
    id: 'nerves',
    name: 'Thần kinh',
    caption: 'Tín hiệu & giác quan',
    systems: ['nervous', 'sensory'],
  },
];

// Từ điển mô tả chuyên biệt bằng tiếng Việt cho 57 cấu trúc giải phẫu trọng điểm
const MO_TA_CHUYEN_BIET = {
  tim: 'Khối cơ bơm máu nằm trong lồng ngực. Nửa tim phải đưa máu lên phổi trao đổi khí; nửa tim trái bơm máu giàu oxy đi nuôi toàn bộ cơ thể.',
  gan: 'Tạng đặc lớn nằm dưới vòm hoành phải. Gan xử lý dưỡng chất hấp thu từ ruột, sản xuất dịch mật và tổng hợp nhiều protein quan trọng trong huyết tương.',
  nao: 'Cơ quan trung ương của hệ thần kinh. Các vùng liên kết chặt chẽ với nhau để đảm nhận nhận thức, vận động, trí nhớ, ngôn ngữ và điều hòa hoạt động sống.',
  'da day': 'Túi cơ nằm giữa thực quản và ruột non, có nhiệm vụ chứa đựng và nhào trộn thức ăn với dịch vị chứa axit và men tiêu hóa trước khi đưa xuống tá tràng.',
  lach: 'Cơ quan dạng bạch huyết nằm ở vùng hạ sườn trái, giúp lọc máu, loại bỏ tế bào hồng cầu già cỗi và tham gia đáp ứng miễn dịch.',
  tuy: 'Tạng nằm sau phúc mạc đảm nhiệm cả chức năng tiêu hóa ngoại tiết (tiết men vào ruột non) và nội tiết (tiết nội tiết tố điều hòa đường huyết).',
  'bang quang': 'Túi cơ rỗng nằm trong vùng chậu, nơi dự trữ nước tiểu từ hai thận đổ xuống qua niệu quản trước khi bài xuất ra ngoài.',
  'khi quan': 'Ống dẫn khí chính nối thanh quản với hai phế quản gốc. Các vòng sụn hình chữ C giúp lòng khí quản luôn mở thông thoáng khi hít thở.',
  'co hoanh': 'Vách cơ rộng ngăn cách khoang ngực và khoang bụng. Khi co lại, cơ hoành hạ xuống làm tăng thể tích lồng ngực để hút không khí vào phổi.',
  phoi: 'Cơ quan xốp và đàn hồi đảm nhận trao đổi khí. Không khí đi đến các phế nang để trao đổi oxy và khí cacbonic với máu trong mạng mao mạch bao quanh.',
  than: 'Cơ quan hình hạt đậu có chức năng lọc máu, cân bằng nước, điện giải, độ pH và đào thải chất cặn bã qua nước tiểu.',
  'tui mat': 'Túi nhỏ nằm dưới mặt tạng của gan, giữ vai trò dự trữ và cô đặc dịch mật, co bóp tống mật xuống tá tràng khi có thức ăn giàu chất béo.',
  'thuc quan': 'Ống cơ nối hầu với dạ dày, vận chuyển thức ăn và nước uống đi xuống nhờ các sóng nhu động nhịp nhàng.',
  'tuy song': 'Bó mô thần kinh dài nằm trong ống sống, truyền dẫn tín hiệu hai chiều giữa não bộ và thân thể, đồng thời điều phối nhiều phản xạ nhanh.',
  'tieu nao': 'Cấu trúc nhiều nếp gấp nằm ở phần sau hố sọ, đảm nhiệm tinh chỉnh động tác vận động, giữ thăng bằng và phối hợp tư thế.',
  'hanh nao': 'Phần thấp nhất của thân não, điều hòa các chức năng sinh tồn thiết yếu như nhịp thở, nhịp tim, huyết áp và là cầu nối dẫn truyền xuống tủy sống.',
  'cau nao': 'Phần phình nằm giữa thân não, đóng vai trò trạm chuyển tiếp tín hiệu giữa đại não, tiểu não và hành não, đồng thời tham gia điều hòa hô hấp và giấc ngủ.',
  'tuyen tien liet': 'Tuyến nằm ngay dưới cổ bàng quang và bao quanh đoạn đầu niệu đạo ở nam giới, tiết dịch góp phần tạo nên tinh dịch.',
  'tinh hoan': 'Tuyến sinh dục nam nằm trong bìu, nơi sản sinh tinh trùng và tiết nội tiết tố sinh dục nam chủ đạo.',
  'xuong dui': 'Xương dài và chắc khỏe nhất trong cơ thể người, kéo dài từ khớp hông xuống đến khớp gối.',
  'xuong chay': 'Xương lớn hơn trong hai xương vùng cẳng chân, gánh phần lớn trọng lượng cơ thể từ khớp gối truyền xuống cổ chân.',
  'xuong mac': 'Xương mảnh chạy song song phía ngoài xương chày, giúp ổn định khớp cổ chân và tạo điểm bám cho nhiều cơ cẳng chân.',
  'xuong banh che': 'Xương vừng nằm trong gân cơ tứ đầu đùi, giúp bảo vệ mặt trước khớp gối và tăng cánh tay đòn khi duỗi gối.',
  'xuong canh tay': 'Xương dài của vùng cánh tay, khớp với ổ chảo xương vai ở phía trên và khớp với xương quay, xương trụ tại khuỷu tay.',
  'xuong quay': 'Xương nằm phía ngoài cẳng tay, có thể xoay quanh xương trụ giúp thực hiện động tác sấp và ngửa bàn tay.',
  'xuong tru': 'Xương nằm phía trong cẳng tay, tạo nên khớp bản lề chính của vùng khuỷu tay.',
  'xuong don': 'Thanh xương hình chữ S nối xương ức với xương vai, truyền lực cơ học từ chi trên vào khung thân mình.',
  'xuong vai': 'Xương dẹt hình tam giác nằm ở vùng lưng trên, là điểm bám của nhiều cơ vai–lưng và tạo ổ khớp cho chỏm xương cánh tay.',
  'xuong uc': 'Xương dẹt nằm chính giữa mặt trước lồng ngực, kết nối các sụn sườn và che chở cho tim cùng hai phổi.',
  'xuong ham duoi': 'Xương lớn và khỏe nhất của khối xương mặt, đồng thời là xương duy nhất của hộp sọ có khớp động phục vụ ăn nhai và phát âm.',
  'xuong chau': 'Xương lớn hợp thành từ ba phần cánh chậu, ngồi và mu; cùng với xương cùng tạo thành khung chậu vững chắc.',
  'xuong cung': 'Xương hình tam giác ở đoạn cuối cột sống, khớp chặt giữa hai xương chậu tạo thành sau khung chậu.',
  'dong mach chu': 'Động mạch lớn nhất cơ thể, xuất phát từ tâm thất trái, uốn cong thành quai động mạch chủ rồi đi xuống qua ngực và bụng để cấp máu toàn thân.',
  'tinh mach chu duoi': 'Tĩnh mạch lớn thu gom máu từ nửa dưới cơ thể đưa trở về tâm nhĩ phải của tim.',
  'tinh mach chu tren': 'Tĩnh mạch lớn dẫn máu từ vùng đầu, cổ, ngực trên và hai tay trở về tâm nhĩ phải của tim.',
  'than dong mach phoi': 'Mạch máu lớn dẫn máu nghèo oxy từ tâm thất phải đi lên rồi chia thành hai động mạch phổi trái và phải.',
  luoi: 'Cơ quan cơ linh hoạt trong khoang miệng, đảm nhận vị giác, đảo trộn thức ăn khi nhai, hỗ trợ nuốt và phát âm.',
  'nhan cau': 'Cầu mắt tiếp nhận ánh sáng đi qua giác mạc và thủy tinh thể để hội tụ lên võng mạc, chuyển thành xung thần kinh thị giác.',
  'thuy tinh the': 'Thấu kính trong suốt và đàn hồi nằm sau mống mắt, thay đổi độ cong để điều tiết tiêu điểm lên võng mạc.',
  'giac mac': 'Màng trong suốt phía trước nhãn cầu, vừa bảo vệ mắt vừa đóng góp phần lớn công suất khúc xạ ánh sáng.',
  'vong mac': 'Lớp mô nhạy sáng lót mặt sau nhãn cầu, chuyển đổi hình ảnh quang học thành tín hiệu điện truyền về não.',
  da: 'Cơ quan có diện tích lớn nhất cơ thể, tạo lớp màng chống thấm bảo vệ, điều hòa thân nhiệt và tiếp nhận xúc giác.',
  'ta trang': 'Đoạn đầu tiên của ruột non, nơi dịch mật và men tụy đổ vào để tiêu hóa mạnh thức ăn từ dạ dày chuyển xuống.',
  'hong trang': 'Đoạn giữa của ruột non, nơi diễn ra phần lớn quá trình hấp thu dưỡng chất vào hệ tuần hoàn.',
  'hoi trang': 'Đoạn cuối của ruột non, chuyên hấp thu vitamin B12 và muối mật trước khi nối tiếp vào manh tràng.',
  'truc trang': 'Đoạn cuối thẳng của ruột già, giữ vai trò chứa chất thải trước khi đào thải ra ngoài.',
  'nieu quan': 'Ống cơ mảnh dẫn nước tiểu từng nhịp từ bể thận xuống bàng quang.',
  'nieu dao': 'Ống dẫn nước tiểu từ bàng quang ra ngoài cơ thể; ở nam giới niệu đạo còn là đường dẫn tinh dịch.',
  'co nhi dau canh tay': 'Cơ hai đầu nằm ở mặt trước cánh tay, đảm nhận động tác gấp khuỷu tay và ngửa cẳng tay.',
  'co tam dau canh tay': 'Cơ ba đầu nằm ở mặt sau cánh tay, giữ vai trò chính trong động tác duỗi thẳng khuỷu tay.',
  'co delta': 'Khối cơ tròn phủ lấy chỏm vai, giúp dang cánh tay sang ngang và hỗ trợ xoay khớp vai.',
  'co nguc lon': 'Cơ bản rộng vùng ngực trước, kéo cánh tay ra trước, khép ngang và xoay trong khớp vai.',
  'co thang': 'Cơ hình thang lớn trải rộng vùng gáy và lưng trên, vận động và ổn định xương vai.',
  'co mong lon': 'Khối cơ lớn nhất cơ thể, giữ vai trò duỗi khớp hông mạnh mẽ khi đứng dậy, đi bộ và leo dốc.',
  'co thang dui': 'Một trong bốn đầu của cơ tứ đầu đùi, vừa giúp duỗi thẳng khớp gối vừa hỗ trợ gấp khớp hông.',
  'co bung chan': 'Cơ nổi rõ ở mặt sau cẳng chân, giúp gấp gan bàn chân (kiễng gót) và hỗ trợ gấp gối.',
  'co may': 'Cơ dài nhất cơ thể, chạy chéo qua mặt trước đùi giúp gấp hông, gấp gối và bắt chéo chân.',
};

// Chuẩn hóa tiếng Việt: BẮT BUỘC đổi Đ/đ thành d trước khi bỏ dấu tổ hợp
export function chuanHoaTimKiem(chuoi) {
  if (!chuoi) return '';
  return String(chuoi)
    .replace(/[Đđ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function timMoTaChuyenBiet(tenCauTruc) {
  const sach = chuanHoaTimKiem(tenCauTruc)
    .replace(/\b(trai|phai)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (MO_TA_CHUYEN_BIET[sach]) return MO_TA_CHUYEN_BIET[sach];
  const m = /^(?:dau|phan|than|bung|thuy)\s+cua\s+(.+)$/.exec(sach);
  if (m && MO_TA_CHUYEN_BIET[m[1]]) return MO_TA_CHUYEN_BIET[m[1]];
  return undefined;
}

export function coMoTaChuyenBiet(tenCauTruc) {
  return timMoTaChuyenBiet(tenCauTruc) !== undefined;
}

export function layMoTaCauTruc(tenCauTruc, idHe) {
  return timMoTaChuyenBiet(tenCauTruc) ?? layHeCoQuan(idHe).description;
}

// Giải nén gói dữ liệu nhị phân gzip trực tiếp trên trình duyệt
async function giaiNenGoi(buffer, expectedBytes) {
  const header = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
  const isGzip = header[0] === 31 && header[1] === 139;
  let result = buffer;
  if (isGzip) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Trình duyệt hiện tại không hỗ trợ giải nén dữ liệu 3D. Vui lòng dùng trình duyệt mới hơn.');
    }
    const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
    result = await new Response(stream).arrayBuffer();
  }
  if (result.byteLength !== expectedBytes) {
    throw new Error('Gói dữ liệu giải phẫu tải về chưa trọn vẹn. Vui lòng tải lại trang.');
  }
  return result;
}

export async function taiDanhMucGiaiPhau(duongDan = 'models/danh-muc-giai-phau.json', signal) {
  const res = await fetch(duongDan, { signal: signal ?? null });
  if (!res.ok) throw new Error('Không thể tải danh mục cấu trúc giải phẫu.');
  return await res.json();
}

async function taiMotGoi(chunk, signal) {
  const res = await fetch(chunk.gzip ?? chunk.url, { signal: signal ?? null });
  if (!res.ok) throw new Error('Không thể tải tệp hình học 3D.');
  return giaiNenGoi(await res.arrayBuffer(), chunk.bytes);
}

export async function taiTatCaGoiHinhHoc(danhMuc, onChunk, tuyChon = {}) {
  const concurrency = tuyChon.concurrency ?? 3;
  let idx = 0;
  const workers = Array.from({ length: Math.min(concurrency, danhMuc.chunks.length) }, async () => {
    while (idx < danhMuc.chunks.length) {
      const current = idx++;
      const chunk = danhMuc.chunks[current];
      if (!chunk) return;
      const buf = await taiMotGoi(chunk, tuyChon.signal);
      onChunk(current, buf);
    }
  });
  await Promise.all(workers);
}

export function docManhHinhHoc(buffer, part) {
  return {
    positions: new Float32Array(buffer, part.positions, part.vertexCount * 3),
    normals: new Int16Array(buffer, part.normals, part.vertexCount * 3),
    indices: new Uint32Array(buffer, part.indices, part.indexCount),
  };
}

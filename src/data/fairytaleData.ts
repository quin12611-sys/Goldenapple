export type CategorySlug =
  | 'magic-mirror'
  | 'poisoned-apple'
  | 'evil-queen'
  | 'enchanted-castle'
  | 'whispering-forest'
  | 'royal-grimoire';

export interface ArtifactItem {
  id: string;
  code: string;
  titleVi: string;
  titleEn: string;
  origin: string;
  material: string;
  description: string;
}

export interface CategoryChapter {
  number: string;
  heading: string;
  body: string;
  quote?: string;
}

export interface CategoryData {
  slug: CategorySlug;
  indexLabel: string;
  titleVi: string;
  titleEn: string;
  shortDesc: string;
  introLead: string;
  coverImage?: string;
  coverAlt: string;
  coverCaption: string;
  accentTone: 'gold' | 'ruby' | 'emerald';
  readTime: string;
  era: string;
  pullQuote: string;
  pullQuoteAuthor: string;
  chapters: CategoryChapter[];
  artifacts: ArtifactItem[];
  keywords: string[];
}

export interface MirrorWhisper {
  id: string;
  question: string;
  reflection: string;
  motif: string;
}

export const HERO_ASSETS = {
  goldenApple: './src/assets/images/golden_apple_hero_1798033679480.jpg',
  palaceCastle: './src/assets/images/palace_hero_castle_1798033678396.jpg',
  magicMirror: './src/assets/images/cat_magic_mirror_1798033679161.jpg',
  poisonedApple: './src/assets/images/cat_poisoned_apple_1798033678320.jpg',
  evilQueen: './src/assets/images/cat_evil_queen_1798033679394.jpg',
  enchantedForest: './src/assets/images/cat_enchanted_forest_1798033682306.jpg',
};

export const CATEGORIES: CategoryData[] = [
  {
    slug: 'magic-mirror',
    indexLabel: 'Chương I',
    titleVi: 'Gương Thần',
    titleEn: 'The Magic Mirror',
    shortDesc: 'Tấm gương cổ bằng bạc đen và đồng chạm trổ, nơi sự thật chỉ hiện ra dưới ánh nến.',
    introLead:
      'Trong căn phòng đá tối sâu nhất của tòa tháp phía Bắc, tấm gương viền hoa hồng bằng đồng cổ chưa bao giờ nịnh hót bất kỳ ai. Mặt kính thủy ngân mờ sương chỉ phản chiếu thứ mà người soi không dám thừa nhận.',
    coverImage: HERO_ASSETS.magicMirror,
    coverAlt: 'Chiếc gương thần cổ điển khung đồng mạ vàng đặt giữa hai ngọn nến sáp và hoa hồng đỏ thẫm',
    coverCaption: 'Hiện vật I · Gương bạc chạm cành hồng gai, bộ sưu tập Hoàng Cung Cũ',
    accentTone: 'gold',
    readTime: '6 phút đọc',
    era: 'Thế kỷ XVII · Lưu trữ Hoàng gia',
    pullQuote:
      'Không có thứ phép thuật nào sắc bén hơn một mặt kính biết nói sự thật khi màn đêm buông xuống.',
    pullQuoteAuthor: 'Ghi chép Phòng Gương, quyển III',
    chapters: [
      {
        number: '01',
        heading: 'Nghệ thuật tráng bạc bóng tối',
        body: 'Những nghệ nhân hoàng gia xưa không dùng thủy tinh trong suốt thông thường. Họ hòa trộn thủy ngân với tro gỗ sồi cháy chậm và bột thạch anh lấy từ rặng núi sương mù, tạo nên chiều sâu như mặt hồ mùa đông. Khi ánh nến chao nghiêng, người đứng trước gương dường như nhìn xuyên qua nhiều lớp thời gian cùng lúc.',
      },
      {
        number: '02',
        heading: 'Lời thì thầm bên kia khung kính',
        body: 'Tương truyền rằng mỗi khi trăng tròn rọi qua ô cửa vòm, bề mặt gương lại gợn lên làn khói vàng nhạt. Những câu hỏi về nhan sắc, quyền lực hay nỗi cô độc đều nhận về câu trả lời ngắn gọn đến lạnh người — không thừa một chữ, chẳng hề an ủi.',
        quote: '“Vẻ đẹp rực rỡ nhất không phải thứ được gương khen ngợi, mà là thứ không bị bóng tối của sự đố kỵ nuốt chửng.”',
      },
      {
        number: '03',
        heading: 'Nghi thức soi tâm',
        body: 'Trước khi gõ tay lên viền gương chạm khắc hình cánh chim ưng, người hỏi phải thắp hai ngọn nến sáp ong màu ngà và đặt một cánh hồng đỏ thẫm lên mặt đá obsidian. Chỉ khi ngọn lửa đứng yên không lay động, lớp sương bạc mới chịu rẽ lối.',
      },
    ],
    artifacts: [
      {
        id: 'mir-01',
        code: 'GA-MIR-01',
        titleVi: 'Khung gương Hoa Hồng Gai',
        titleEn: 'Briar Rose Gilded Frame',
        origin: 'Phòng Tháp Bắc',
        material: 'Đồng thau hun đen, lá vàng cổ, đá ruby mài tròn',
        description: 'Viền chạm nổi ba mươi hai nụ hồng nở rộ và gai nhọn tượng trưng cho vẻ đẹp song hành cùng hiểm nguy.',
      },
      {
        id: 'mir-02',
        code: 'GA-MIR-02',
        titleVi: 'Chân nến sáp ong Hoàng gia',
        titleEn: 'Taper Candelabra Pair',
        origin: 'Xưởng đúc Thung Lũng Đêm',
        material: 'Đồng cổ đánh bóng mờ, sáp ong nguyên chất',
        description: 'Cặp chân nến dùng để ổn định ánh sáng dịu nhẹ trước mặt kính, tránh phản chiếu gắt.',
      },
    ],
    keywords: ['Gương cổ', 'Sự thật', 'Ánh nến', 'Huyền bí'],
  },
  {
    slug: 'poisoned-apple',
    indexLabel: 'Chương II',
    titleVi: 'Táo Độc Hoàng Kim',
    titleEn: 'The Forbidden Apples',
    shortDesc: 'Sự đối lập mê hoặc giữa quả táo vàng rực như bảo thạch và trái táo đỏ ruby ẩn chứa bí mật.',
    introLead:
      'Một nửa mang sắc đỏ thẫm của nhung rượu vang, một nửa tỏa sáng như vàng lá chạm khắc tinh xảo. Trong khu vườn kín của GOLDEN APPLE, trái táo không chỉ là vật dẫn trong truyện cổ mà là biểu tượng của lựa chọn, cám dỗ và phép biến hóa.',
    coverImage: HERO_ASSETS.poisonedApple,
    coverAlt: 'Quả táo đỏ ruby đọng sương bên cạnh quả táo kim loại vàng chạm khắc đặt trên nhung xanh rừng thẳm',
    coverCaption: 'Hiện vật II · Cặp táo Đối Nghịch: Ruby Đêm và Hoàng Kim Cổ Điển',
    accentTone: 'ruby',
    readTime: '7 phút đọc',
    era: 'Bộ sưu tập Thực vật Huyền bí',
    pullQuote:
      'Sự quyến rũ nguy hiểm nhất luôn khoác lên mình vẻ ngoài hoàn hảo đến mức không ai nỡ chối từ.',
    pullQuoteAuthor: 'Dược điển Bóng Tối, trang 48',
    chapters: [
      {
        number: '01',
        heading: 'Hai nửa của một lời nguyền',
        body: 'Trong truyền thuyết cung đình cổ, quả táo đỏ ruby tượng trưng cho giấc ngủ mê say và khát vọng trần thế, còn quả táo vàng kim loại giữ vai trò chìa khóa mở cánh cổng bước qua tấm gương. Đặt cạnh nhau trên nhung xanh thẫm của rừng cổ thụ, hai sắc thái ấy tạo nên bản giao hưởng của ánh sáng và bóng tối.',
      },
      {
        number: '02',
        heading: 'Hương dược trong lọ pha lê cắt giác',
        body: 'Trên bàn gỗ sồi lâu năm, những chiếc lọ thủy tinh cắt giác lưu giữ giọt sương đêm, tinh dầu hoa hồng đen và nhựa cây hổ phách. Ánh đèn hắt qua từng cạnh pha lê khiến làn khói xanh ngọc mảnh như dải lụa vờn quanh cuống táo, gợi nhớ phòng bào chế bí mật ẩn sau giá sách cổ.',
        quote: '“Vỏ quả bóng loáng như mặt hồ lặng; chỉ người tinh tường mới nhận ra ánh phản chiếu khác thường ở phần cuống.”',
      },
      {
        number: '03',
        heading: 'Bảo thạch mang hình trái cây',
        body: 'Những người thợ kim hoàn lấy cảm hứng từ câu chuyện cổ đã chế tác Táo Vàng từ hợp kim vàng champagne kết hợp đá quý mài đa giác. Mỗi vết cắt phản chiếu ánh nến theo một góc khác nhau, biến vật phẩm thần thoại thành kiệt tác trang sức vượt thời gian.',
      },
    ],
    artifacts: [
      {
        id: 'app-01',
        code: 'GA-APP-01',
        titleVi: 'Táo Đỏ Ruby Đọng Sương',
        titleEn: 'Crimson Velvet Apple',
        origin: 'Vườn Cấm phía Đông',
        material: 'Sơn mài pha lê đỏ thẫm, phủ men thủy tinh lạnh',
        description: 'Bề mặt láng mịn như ngọc hồng lựu dưới ánh lửa, gợi nhớ trái táo mê hoặc trong đêm lạnh.',
      },
      {
        id: 'app-02',
        code: 'GA-APP-02',
        titleVi: 'Táo Vàng Chạm Nổi Hoàng Gia',
        titleEn: 'Filigree Golden Apple',
        origin: 'Kho Báu Vương Triều',
        material: 'Vàng champagne chạm lọng, đính đá thạch anh trắng',
        description: 'Tác phẩm kim hoàn lấy cảm hứng từ hoa văn Baroque với lá vàng khắc gân thủ công.',
      },
    ],
    keywords: ['Táo vàng', 'Ruby đỏ', 'Dược liệu cổ', 'Trang sức'],
  },
  {
    slug: 'evil-queen',
    indexLabel: 'Chương III',
    titleVi: 'Hoàng Hậu Độc Ác',
    titleEn: 'The Evil Queen',
    shortDesc: 'Vương miện ruby, ren đen, bút lông quạ và vẻ đẹp kiêu hãnh không khuất phục của vị nữ hoàng trong bóng tối.',
    introLead:
      'Vượt ra khỏi định kiến giản đơn của những trang truyện trẻ thơ, hình tượng Hoàng Hậu trong thế giới Gothic Hoàng Gia là chân dung của trí tuệ sắc lạnh, gu thẩm mỹ xa hoa và nỗi ám ảnh sâu kín về thời gian lẫn vị thế tối thượng.',
    coverImage: HERO_ASSETS.evilQueen,
    coverAlt: 'Chiếc vương miện vàng cổ đính đá ruby đặt trên vải nhung đỏ rượu cùng ren đen và bút lông quạ',
    coverCaption: 'Hiện vật III · Vương miện Đá Đỏ, ren đen và bút lông quạ của Phòng Viết Hoàng Hậu',
    accentTone: 'ruby',
    readTime: '8 phút đọc',
    era: 'Biên niên sử Hoàng tộc',
    pullQuote:
      'Vương miện không làm nên khí chất của một nữ hoàng; chính cái giá bà sẵn sàng trả cho sự cô độc mới định nghĩa ngai vàng.',
    pullQuoteAuthor: 'Thư viện Cánh Tây, bản chép tay',
    chapters: [
      {
        number: '01',
        heading: 'Vẻ đẹp của quyền lực và bóng râm',
        body: 'Phong cách của Hoàng Hậu được dệt nên từ lụa nhung đỏ rượu vang, ren đen dệt thủ công và đá mã não cắt vát. Không có gam màu ồn ào hay đường nét rườm rà; mọi chi tiết đều sắc sảo, kiệm lời nhưng toát lên uy quyền tuyệt đối ngay khi bước qua khung cửa vòm.',
      },
      {
        number: '02',
        heading: 'Chiếc bút lông quạ và những bức thư không gửi',
        body: 'Bên cạnh chiếc vương miện đính ngọc hồng lựu mài tròn là cây bút lông vũ đen và vài giọt mực khô đọng trên thảm nhung. Người ta nói rằng trước mỗi quyết định lạnh lùng, bà đều ngồi hàng giờ dưới ánh nến cô quạnh, viết ra nỗi sợ bị lãng quên rồi gấp lại niêm phong bằng sáp đỏ.',
        quote: '“Chiếc vương miện nặng nhất không phải bằng vàng ròng, mà là chiếc vương miện khiến ta không bao giờ dám nhắm mắt yên giấc.”',
      },
      {
        number: '03',
        heading: 'Di sản thẩm mỹ Gothic Hoàng Gia',
        body: 'Từ hoa hồng thẫm chớm héo đến trâm cài áo bằng bạc hun, hình tượng nữ hoàng bí ẩn truyền cảm hứng bất tận cho hội họa Baroque, trang sức cổ điển và thời trang cao cấp hiện đại.',
      },
    ],
    artifacts: [
      {
        id: 'qen-01',
        code: 'GA-QEN-01',
        titleVi: 'Vương miện Hồng Lựu Đêm',
        titleEn: 'Cabochon Ruby Crown',
        origin: 'Ngai Vàng Obsidian',
        material: 'Vàng cổ 18k, ngọc trai nước ngọt, đá ruby cabochon',
        description: 'Thiết kế đỉnh nhọn Gothic cân xứng, phản chiếu sắc đỏ trầm ấm trong ánh nến phòng đá.',
      },
      {
        id: 'qen-02',
        code: 'GA-QEN-02',
        titleVi: 'Trâm cài Mã Não Đen',
        titleEn: 'Onyx Sovereign Brooch',
        origin: 'Tủ Trang Sức Hoàng Hậu',
        material: 'Đá onyx đen tuyền, viền vàng khắc nổi và ruby vụn',
        description: 'Vật phẩm biểu trưng cho sự trầm tĩnh và kín đáo, thường ghim trên cổ áo nhung đen.',
      },
    ],
    keywords: ['Vương miện', 'Nhung đỏ', 'Gothic', 'Hoàng tộc'],
  },
  {
    slug: 'enchanted-castle',
    indexLabel: 'Chương IV',
    titleVi: 'Lâu Đài Cổ Tích',
    titleEn: 'The Enchanted Castle',
    shortDesc: 'Những ô cửa vòm thắp nến, cổng sắt uốn hoa văn và khu vườn hồng chìm trong sương xanh chạng vạng.',
    introLead:
      'Ẩn mình phía sau những hàng cây bách cổ thụ, tòa lâu đài bằng đá xám vươn thẳng những ngọn tháp nhọn lên nền trời xanh thẫm. Hàng trăm ô cửa kính vòm bừng sáng ánh nến ấm, mời gọi kẻ lữ hành bước qua cánh cổng sắt rèn phủ đầy hoa hồng.',
    coverImage: HERO_ASSETS.palaceCastle,
    coverAlt: 'Tòa lâu đài cổ tích kiến trúc Gothic rực sáng ánh nến phía sau khu vườn hồng mờ sương và cổng sắt uốn',
    coverCaption: 'Hiện vật IV · Mặt tiền phía Nam và Vườn Hồng Sương Mù vào giờ chạng vạng',
    accentTone: 'gold',
    readTime: '6 phút đọc',
    era: 'Kiến trúc Gothic Phục hưng',
    pullQuote:
      'Mỗi hành lang đá trong lâu đài đều lưu giữ tiếng vang của một câu chuyện từng thì thầm qua hàng thế kỷ.',
    pullQuoteAuthor: 'Họa đồ Hoàng Cung, tờ 12',
    chapters: [
      {
        number: '01',
        heading: 'Cánh cổng sắt và con đường đá ướt sương',
        body: 'Lối dẫn vào cung điện lát bằng những phiến đá cuội sẫm màu loang ánh đèn lồng màu hổ phách. Đôi bên lan can đá là bụi hồng leo đỏ sẫm và hồng phấn phai màu, phủ lớp sương mỏng mỗi khi hoàng hôn vừa tắt.',
      },
      {
        number: '02',
        heading: 'Đại sảnh ánh nến và Thư viện cổ',
        body: 'Bên trong bức tường đá dày là những mái vòm cao vút, đèn chùm bằng đồng thau cổ và dãy giá sách chạm kịch trần. Không gian vừa trang nghiêm vừa ấm áp nhờ hương gỗ tuyết tùng, giấy da cũ và sáp ong cháy dịu.',
        quote: '“Ai bước qua cổng sắt lúc chạng vạng sẽ thấy thời gian trôi chậm lại như mật ong vàng trong bình pha lê.”',
      },
      {
        number: '03',
        heading: 'Nhịp điệu của bóng tối và ánh vàng',
        body: 'Màu xanh thẫm của bầu trời đêm hòa quyện cùng sắc xanh rừng rậm và ánh nến vàng kim tạo nên chiều sâu điện ảnh đặc trưng — nơi vẻ đẹp không nằm ở sự chói lòa mà ở khoảng lặng bí ẩn giữa những vòm đá.',
      },
    ],
    artifacts: [
      {
        id: 'cas-01',
        code: 'GA-CAS-01',
        titleVi: 'Huy hiệu Cổng Sắt Hoàng Gia',
        titleEn: 'Wrought-Iron Royal Crest',
        origin: 'Sân trước Phía Nam',
        material: 'Sắt rèn thủ công, sơn tĩnh điện đen mờ điểm vàng',
        description: 'Họa tiết dây leo và khiên hoàng gia đối xứng, chào đón du khách bước vào khuôn viên cung điện.',
      },
      {
        id: 'cas-02',
        code: 'GA-CAS-02',
        titleVi: 'Đèn lồng Vườn Hồng',
        titleEn: 'Garden Lantern of Dusk',
        origin: 'Lối đi Vườn Hoa',
        material: 'Đồng thau chống gỉ, kính vát cổ màu hổ phách',
        description: 'Tỏa ánh sáng vàng ấm soi lối đá sương mù mà không phá vỡ sự tĩnh mịch của khu vườn đêm.',
      },
    ],
    keywords: ['Lâu đài', 'Kiến trúc Gothic', 'Vườn hồng', 'Ánh nến'],
  },
  {
    slug: 'whispering-forest',
    indexLabel: 'Chương V',
    titleVi: 'Khu Rừng Bí Ẩn',
    titleEn: 'The Whispering Forest',
    shortDesc: 'Những gốc sồi rêu phong, hoa rừng trắng ngà, pha lê phát sáng và lối mòn đá dẫn về tháp lâu đài xa xăm.',
    introLead:
      'Vượt qua tường thành phía Bắc là khu rừng xanh thẫm ngàn năm tuổi. Dưới tán sồi cổ thụ phủ đầy rêu ngọc lục bảo, sương bạc là là mặt đất quanh những cụm hoa dại trắng ngà và những mảnh pha lê âm thầm bắt ánh hoàng hôn.',
    coverImage: HERO_ASSETS.enchantedForest,
    coverAlt: 'Khu rừng cổ thụ phủ rêu xanh thẳm với con đường đá rải pha lê và đèn lồng dẫn tới lâu đài xa xa',
    coverCaption: 'Hiện vật V · Con đường Sỏi Đêm xuyên qua Rừng Cổ Thụ',
    accentTone: 'emerald',
    readTime: '7 phút đọc',
    era: 'Địa đồ Thiên nhiên Huyền bí',
    pullQuote:
      'Khu rừng không hề im lặng; nó chỉ cất lời bằng tiếng gió xuyên tán sồi dành riêng cho người biết lắng nghe.',
    pullQuoteAuthor: 'Nhật ký Người Giữ Rừng, mùa thu',
    chapters: [
      {
        number: '01',
        heading: 'Sắc xanh cổ thụ và màn sương bạc',
        body: 'Ánh nắng cuối ngày xuyên qua những cành cây đan xen như mái vòm nhà thờ tự nhiên, biến lớp rêu ẩm thành thảm nhung lục bảo sâu thẳm. Con đường đá rêu phong uốn lượn nhẹ nhàng, điểm xuyết vài ngọn đèn lồng đồng hắt ánh vàng dịu.',
      },
      {
        number: '02',
        heading: 'Tinh thể dẫn lối trong bóng tối',
        body: 'Dọc hai mép lối mòn là những cụm thạch anh tự nhiên phản chiếu ánh sáng mờ ảo. Truyền thuyết kể rằng chúng đánh dấu ranh giới an toàn giữa thế giới thực và miền cổ tích sâu hơn phía bên kia màn sương.',
        quote: '“Đừng hái bông hoa trắng mọc ngay chân gốc sồi; chúng giữ ký ức ánh trăng cho cả khu rừng.”',
      },
      {
        number: '03',
        heading: 'Khoảng nhìn về tòa tháp xa xăm',
        body: 'Từ khúc quanh cuối rừng, bóng dáng những ngọn tháp nhọn của Lâu Đài Cổ Tích hiện lên giữa nền trời vàng nhạt — nhắc nhớ rằng dù hành trình xuyên qua bóng tối có xa đến đâu, ánh sáng hoàng gia vẫn đang chờ phía cuối con đường.',
      },
    ],
    artifacts: [
      {
        id: 'for-01',
        code: 'GA-FOR-01',
        titleVi: 'Cụm pha lê Lối Mòn',
        titleEn: 'Wayfarer Quartz Cluster',
        origin: 'Bờ suối Rừng Sồi',
        material: 'Thạch anh trắng tự nhiên lẫn vân vàng nhạt',
        description: 'Phát sáng nhẹ dưới ánh đèn lồng và ánh trăng, giúp người đi đêm nhận ra lối đá chính.',
      },
      {
        id: 'for-02',
        code: 'GA-FOR-02',
        titleVi: 'Hoa dại Trắng Ngà',
        titleEn: 'Ivory Twilight Blossom',
        origin: 'Thảm cỏ phía Tây',
        material: 'Tiêu bản thực vật ép khô trong khung kính đồng',
        description: 'Loài hoa chỉ nở dịu dàng khi sương chiều buông xuống và ánh sáng bắt đầu tắt.',
      },
    ],
    keywords: ['Rừng cổ tích', 'Xanh lục bảo', 'Pha lê', 'Đèn lồng'],
  },
  {
    slug: 'royal-grimoire',
    indexLabel: 'Chương VI',
    titleVi: 'Kho Tàng Cổ Thư',
    titleEn: 'The Royal Grimoire',
    shortDesc: 'Những trang chép tay viền vàng, thi ca cổ tích, biểu tượng hoa hồng và điển tích trang sức hoàng gia.',
    introLead:
      'Mỗi biểu tượng trong GOLDEN APPLE đều bắt nguồn từ một dòng mực vàng trên trang giấy da ngà. Kho tàng cổ thư tập hợp những đoạn văn lưu trữ, bảng màu hoàng gia và ý nghĩa ẩn sau từng loài hoa, viên đá và vật phẩm quý.',
    coverAlt: 'Trang cổ thư hoàng gia viền vàng đồng với biểu tượng Táo Vàng chạm khắc trên nền da sẫm',
    coverCaption: 'Hiện vật VI · Bản thảo mạ vàng lưu giữ điển tích Táo Vàng và Hoa Hồng Đỏ',
    accentTone: 'gold',
    readTime: '5 phút đọc',
    era: 'Thư khố Mật · Bản thảo Hoàng kim',
    pullQuote:
      'Mực phai theo năm tháng, nhưng những câu chuyện đẹp đẽ thì càng nhuốm bụi thời gian càng tỏa sáng.',
    pullQuoteAuthor: 'Lời tựa Cổ Thư Hoàng Gia',
    chapters: [
      {
        number: '01',
        heading: 'Biểu tượng sắc màu của Vương triều',
        body: 'Vàng champagne đại diện cho trí tuệ bền bỉ và ánh sáng không tắt; đỏ ruby mang hơi thở của đam mê, quyền lực và phép màu; trắng ngà nhắc nhớ sự thanh khiết của tuyết đầu mùa; trong khi đen huyền bí và xanh rừng sâu ôm trọn chiều sâu của bí mật chưa kể.',
      },
      {
        number: '02',
        heading: 'Ngôn ngữ của Hoa Hồng và Trái Táo',
        body: 'Trong sách lễ nghi cổ, một đóa hồng đỏ thẫm đặt trên mặt bàn đá là lời hứa về sự kín tiếng, còn hình chạm trái táo vàng trên ấn triện tượng trưng cho cánh cửa bước vào thế giới nội tâm giàu tưởng tượng.',
        quote: '“Hãy gõ khẽ ba lần lên trang bìa mạ vàng; câu chuyện chỉ mở ra cho kẻ đến với sự tò mò thanh lịch.”',
      },
      {
        number: '03',
        heading: 'Lưu giữ khoảnh khắc của riêng bạn',
        body: 'Khách viếng thăm đăng nhập tài khoản có thể đánh dấu những chương yêu thích và lưu lại cảm nhận riêng bên tấm gương cổ để xây dựng bộ sưu tập cổ tích cá nhân qua thời gian.',
      },
    ],
    artifacts: [
      {
        id: 'gri-01',
        code: 'GA-GRI-01',
        titleVi: 'Bản thảo Khóa Đồng',
        titleEn: 'Brass-Clasped Folio',
        origin: 'Tầng hầm Thư viện',
        material: 'Bìa da burgundy dập vàng, giấy ngà cotton thủ công',
        description: 'Cuốn sổ chép tay lưu giữ điển tích, hình minh họa thực vật và biểu tượng thiên văn cổ.',
      },
      {
        id: 'gri-02',
        code: 'GA-GRI-02',
        titleVi: 'Ấn triện Táo Vàng',
        titleEn: 'Golden Apple Wax Seal',
        origin: 'Bàn Thư Lại Hoàng Cung',
        material: 'Đồng nguyên khối chạm chìm, sáp niêm phong màu ruby',
        description: 'Dùng để đóng dấu lên những bức thư bí mật gửi đi từ điện chính lúc nửa đêm.',
      },
    ],
    keywords: ['Cổ thư', 'Biểu tượng', 'Thi ca', 'Hoàng gia'],
  },
];

export const MIRROR_WHISPERS: MirrorWhisper[] = [
  {
    id: 'w1',
    question: 'Hỡi Gương Thần, điều gì làm nên vẻ đẹp không phai?',
    reflection:
      'Sự dịu dàng không làm lu mờ khí chất sắc sảo. Vẻ đẹp bền lâu nhất là khi bạn bước đi trong bóng tối mà vẫn giữ trọn ánh sáng của riêng mình.',
    motif: 'Gương Bạc · Đêm Trăng Non',
  },
  {
    id: 'w2',
    question: 'Trái táo vàng và trái táo đỏ, tôi nên chọn điều nào?',
    reflection:
      'Trái táo đỏ dạy ta biết cảnh giác trước những lời hứa ngọt ngào; trái táo vàng trao ta dũng khí để mở cánh cửa chưa ai dám bước qua.',
    motif: 'Vườn Cấm · Giao Mùa',
  },
  {
    id: 'w3',
    question: 'Vì sao lâu đài cổ vẫn sáng đèn trong màn sương lạnh?',
    reflection:
      'Bởi mỗi câu chuyện đẹp đều cần một ngọn nến được thắp sẵn cho người lữ hành biết dừng chân chiêm ngưỡng thay vì vội vã lướt qua.',
    motif: 'Tháp Phía Nam · Chạng Vạng',
  },
  {
    id: 'w4',
    question: 'Tôi có thể tìm thấy điều gì phía sau tấm gương?',
    reflection:
      'Không phải hình ảnh một người xa lạ, mà là phiên bản điềm tĩnh, sâu sắc và huyền bí nhất đang chờ chính bạn lắng nghe.',
    motif: 'Nội Tâm · Phòng Gương',
  },
];

export const getCategoryBySlug = (slug: CategorySlug): CategoryData => {
  return CATEGORIES.find((cat) => cat.slug === slug) ?? CATEGORIES[0];
};

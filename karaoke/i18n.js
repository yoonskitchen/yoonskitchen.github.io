// 메뉴 화면 언어. 코드는 한국어로 적고, 화면에 붙는 순간 아래 표를 보고 바꾼다. 줄마다: 한국어 | 베트남어 | 영어
// 새 문구를 넣으면 여기에도 한 줄 더할 것. 빠진 문구는 콘솔에 "번역 없음"으로 나온다
const WORDS = `
노래방 스튜디오|Karaoke Studio|Karaoke Studio
노래방에서 찍은 영상을 고르면 음정을 다듬고 화면을 꾸며서 틱톡용 세로 영상으로 만들어 줘요. 자막도 알아서 넣어요. 지금 보이는 그림은 예시예요.|Chọn video quay ở karaoke, app sẽ chỉnh giọng, làm đẹp hình và tạo video dọc cho TikTok. Phụ đề cũng được thêm tự động. Hình đang hiện chỉ là ví dụ.|Pick a video from karaoke and this tunes your voice, dresses up the picture and makes a vertical video for TikTok. Captions are added for you. The picture showing now is an example.
노래방 영상 고르기|Chọn video karaoke|Choose a karaoke video
다른 영상 고르기|Chọn video khác|Choose another video
영상은 이 기기 안에서만 편집되고 어디에도 올라가지 않아요.|Video chỉ được chỉnh ngay trên máy này, không tải lên đâu cả.|Your video is edited on this device only and is never uploaded.
내 컴퓨터에 설치하기|Cài vào máy tính|Install on my computer
바탕 화면 프로그램처럼 따로 열 수 있어요.|Mở riêng được như một phần mềm trên máy.|Opens on its own, like a desktop program.
설치한 프로그램 열기|Mở phần mềm đã cài|Open the installed app
이 컴퓨터에 설치되어 있어요. 윈도우 시작 메뉴에서 "노래방 스튜디오"를 찾아 열 수도 있어요.|Máy này đã cài rồi. Bạn cũng có thể tìm "노래방 스튜디오" trong menu Start của Windows.|Installed on this computer. You can also find "노래방 스튜디오" in the Windows Start menu.
열지 못했어요. 시작 메뉴에서 "노래방 스튜디오"를 찾아 열어 주세요.|Chưa mở được. Hãy tìm "노래방 스튜디오" trong menu Start.|Couldn't open it. Find "노래방 스튜디오" in the Start menu.
설치하지 못했어요. 잠시 뒤 다시 눌러 주세요.|Chưa cài được. Lát nữa bấm lại nhé.|Couldn't install. Try again in a moment.
지금은 할 수 없어요. 잠시 뒤 다시 눌러 주세요.|Bây giờ chưa làm được. Lát nữa bấm lại nhé.|Not possible right now. Try again in a moment.
화면이 어두우면 눌러서 밝게 보기|Màn hình tối? Bấm để sáng lên|Screen too dark? Tap to brighten
밝게 보기 켜짐 (색이 이상하면 다시 누르기)|Đang bật chế độ sáng (màu lạ thì bấm lại)|Bright view on (tap again if colours look odd)
화면 버전 12월 31일 (2)|Phiên bản 31/12 (2)|Version 31 December (2)
메뉴 언어|Ngôn ngữ menu|Menu language
미리보기|Xem trước|Preview
재생|Phát|Play
멈춤|Dừng|Pause
재생 위치|Vị trí phát|Playback position
소리 비교|So sánh âm thanh|Compare sound
원래|Gốc|Original
다듬은|Đã chỉnh|Tuned
다듬은 뒤|Đã chỉnh|Tuned
영상|Video|Video
목소리|Giọng|Voice
화면|Hình|Look
글자|Chữ|Text
저장|Lưu|Save
올릴 부분|Đoạn sẽ đăng|Part to post
소리 모양과 자를 구간|Dạng sóng và đoạn cắt|Waveform and trim range
시작|Đầu|Start
끝|Cuối|End
1초 앞|Lùi 1 giây|1s earlier
1초 뒤|Tới 1 giây|1s later
지금 위치부터|Từ chỗ này|From here
신나는 부분 찾기|Tìm đoạn hay|Find best part
전체|Tất cả|All
목소리 다듬기|Chỉnh giọng|Tune my voice
다 다듬었어요|Đã chỉnh xong|Tuned
목소리 칸에서 느낌을 바꿀 수 있어요.|Vào mục Giọng để đổi phong cách.|Change the style in the Voice tab.
부분을 바꿨으니 목소리를 다시 다듬어야 해요.|Bạn đã đổi đoạn, cần chỉnh giọng lại.|You changed the part, so the voice needs tuning again.
3분이 넘으면 오래 걸려요. 휴대폰에서는 60초쯤을 권해요.|Trên 3 phút sẽ rất lâu. Dùng điện thoại thì nên khoảng 60 giây.|Over 3 minutes takes long. About 60 seconds is best on a phone.
목소리와 반주를 나눈 뒤 음정을 맞춰요. 화면을 켜 두세요.|App tách giọng khỏi nhạc rồi chỉnh cao độ. Hãy để màn hình sáng.|Separates voice from music, then fixes the pitch. Keep the screen on.
먼저 목소리를 다듬어야 바뀐 소리를 들을 수 있어요. 영상 칸의 "목소리 다듬기"를 눌러 주세요.|Cần chỉnh giọng trước mới nghe được thay đổi. Bấm "Chỉnh giọng" ở mục Video.|Tune the voice first to hear changes. Press "Tune my voice" in the Video tab.
영상을 고르면 여기서 목소리를 바꿀 수 있어요.|Chọn video xong, bạn đổi giọng ở đây.|Choose a video and you can change the voice here.
어떤 느낌으로 부를까요|Chọn phong cách giọng|Choose a singing style
원래 목소리|Giọng gốc|Original voice
손대지 않고 음량만|Chỉ chỉnh âm lượng|Volume only
자연스럽게|Tự nhiên|Natural
티 안 나게 살짝|Chỉnh nhẹ, khó nhận ra|A light touch
발라드 가수|Ca sĩ ballad|Ballad singer
촉촉한 울림|Vang êm, mượt|Soft, warm reverb
아이돌|Idol|Idol
또렷하고 화음까지|Rõ nét, có bè|Clear, with harmony
트로트|Trot|Trot
꺾기는 살리고 메아리|Giữ luyến láy, có echo|Keeps the bends, adds echo
콘서트홀|Nhà hát lớn|Concert hall
큰 공연장 울림|Vang như sân khấu lớn|Big hall reverb
오토튠|Auto-tune|Auto-tune
기계음이 확 나게|Giọng máy rõ rệt|Strong robotic sound
노래의 조성에 맞는 가장 가까운 음을 기준으로 잰 값이에요.|Đo theo nốt gần nhất đúng tông của bài.|Measured against the nearest note in the song's key.
세밀하게|Tinh chỉnh|Fine tuning
음정 맞추는 세기|Độ mạnh chỉnh cao độ|Pitch correction strength
떨림과 꺾기 살리기|Giữ rung và luyến|Keep vibrato and bends
음을 옮기는 빠르기 (작을수록 기계음)|Tốc độ chuyển nốt (càng nhỏ càng giống máy)|Note change speed (lower is more robotic)
목소리 크기|Âm lượng giọng|Voice volume
반주 크기|Âm lượng nhạc|Music volume
울림|Độ vang|Reverb
메아리|Echo|Echo
화음|Hát bè|Harmony
목소리 겹치기|Nhân đôi giọng|Voice doubling
또렷함|Độ rõ|Clarity
쉬는 부분 잡음 줄이기|Giảm ồn lúc nghỉ|Reduce noise in the breaks
노래의 조성|Tông bài hát|Song key
자동으로 찾기|Tự động tìm|Find automatically
가리지 않기 (반음 모두)|Không giới hạn (mọi nốt)|Any (all semitones)
음 하나씩 고치기|Sửa từng nốt|Fix single notes
막대를 누르면 그 음만 바꿀 수 있어요. 회색 선은 원래 목소리, 보라 선은 다듬은 목소리예요.|Bấm vào thanh để đổi riêng nốt đó. Đường xám là giọng gốc, đường tím là giọng đã chỉnh.|Tap a bar to change just that note. Grey is your original voice, purple is the tuned one.
목소리를 다듬으면 여기에 음이 보여요|Chỉnh giọng xong, các nốt hiện ở đây|Notes appear here after tuning
음을 골라 주세요|Hãy chọn một nốt|Choose a note
반음 위|Lên nửa cung|Semitone up
반음 아래|Xuống nửa cung|Semitone down
그대로 두기|Giữ nguyên|Leave as sung
처음으로|Đặt lại|Reset
듣기|Nghe|Listen
색감|Màu sắc|Colour
원본|Gốc|Original
맑은 피부|Da sáng|Clear skin
콘서트|Sân khấu|Concert
필름|Phim|Film
캔디|Kẹo ngọt|Candy
도시의 밤|Phố đêm|City night
비디오테이프|Băng video|Videotape
흑백|Đen trắng|Black and white
색감 세기|Độ đậm màu|Colour strength
피부 부드럽게|Mịn da|Smooth skin
밝기|Độ sáng|Brightness
효과|Hiệu ứng|Effects
무대 조명|Đèn sân khấu|Stage lights
박자 줌|Zoom theo nhịp|Beat zoom
반짝이|Lấp lánh|Sparkles
하트|Trái tim|Hearts
소리 물결|Sóng âm|Sound wave
네온 테두리|Viền neon|Neon frame
화면 맞추기|Khung hình|Framing
꽉 채우기|Lấp đầy|Fill
전체 보이기|Hiện toàn bộ|Show all
좌우 뒤집기|Lật ngang|Mirror
확대|Phóng to|Zoom
좌우 위치|Vị trí ngang|Horizontal position
위아래 위치|Vị trí dọc|Vertical position
영상에 넣을 언어|Ngôn ngữ trong video|Language in the video
베트남어|Tiếng Việt|Vietnamese
영어|Tiếng Anh|English
제목, 자막, 점수판, 올릴 때 쓸 글이 모두 이 언어로 나와요.|Tiêu đề, phụ đề, bảng điểm và lời đăng đều dùng ngôn ngữ này.|The title, captions, score board and post text all use this language.
자막|Phụ đề|Captions
자막 알아서 넣기|Tự động thêm phụ đề|Add captions for me
노래의 시작, 고음, 쉬는 부분, 끝에 맞춰 자막이 들어가요. 아무것도 안 적어도 돼요.|Phụ đề khớp với lúc bắt đầu, nốt cao, đoạn nghỉ và kết bài. Bạn không cần viết gì.|Captions follow the start, high notes, breaks and ending. You don't need to write anything.
영상을 고르면 자막이 여기에 나와요.|Chọn video xong, phụ đề hiện ở đây.|Choose a video and the captions appear here.
다른 문구로 바꾸기|Đổi câu khác|Use other phrases
하고 싶은 말이 있으면 적어 주세요 (안 적어도 돼요)|Muốn nói gì thì ghi vào đây (không bắt buộc)|Anything you want to say (optional)
예: 친구 생일에 부른 노래|Ví dụ: hát mừng sinh nhật bạn|Example: sung for a friend's birthday
AI가 새로 쓰기|Nhờ AI viết mới|Let AI write new ones
시작 화면|Mở đầu|Opening
첫 소절|Câu đầu|First line
가장 높은 음|Nốt cao nhất|Highest note
길게 끄는 음|Nốt ngân dài|Long note
쉬는 부분|Đoạn nghỉ|Break
중간|Giữa bài|Middle
마무리|Kết|Ending
직접 고친 자막|Phụ đề bạn đã sửa|Edited by you
이 자막은 안 나와요|Phụ đề này sẽ không hiện|This caption won't show
비우면 안 나와요|Để trống thì không hiện|Leave empty to hide
한글은 안 나와요. 베트남어로 적어 주세요|Chữ Hàn không hiện, hãy nhập tiếng Việt|Korean will not show, please retype it
맨 위 글자 모양|Kiểu chữ trên cùng|Top text style
예능 자막|Gameshow|Variety show
네온사인|Đèn neon|Neon sign
손글씨|Viết tay|Handwriting
음반 카드|Thẻ đĩa nhạc|Record card
영상 내내 보이기 (끄면 처음 6초만)|Hiện suốt video (tắt thì chỉ 6 giây đầu)|Show the whole time (off: first 6 seconds)
노래 제목과 가사도 직접 넣기|Tự thêm tên bài và lời|Add the song title and lyrics yourself
베트남어로 바로 적어 주세요. 적은 그대로 영상에 나와요.|Hãy nhập thẳng bằng tiếng Việt. Video sẽ hiện đúng như bạn nhập.|Type it in the language of your video. It appears exactly as you type it.
노래 제목|Tên bài hát|Song title
제목|Tiêu đề|Title
아래 글|Dòng dưới|Line below
예: 퇴근하고 한 곡|Ví dụ: Tan làm hát một bài|Example: One song after work
가사|Lời bài hát|Lyrics
한 줄에 한 소절씩 적어 주세요|Mỗi dòng một câu hát|One phrase per line
자동으로 맞추기|Tự khớp giờ|Sync automatically
들으면서 맞추기|Vừa nghe vừa khớp|Sync by tapping
그만 맞추기|Ngừng khớp|Stop syncing
아직|Chưa|Not set
노래방 화면|Kiểu karaoke|Karaoke screen
감성|Nhẹ nhàng|Soft
통통|Nhún nhảy|Bouncy
영상에 나올 글|Chữ sẽ hiện trong video|Text in the video
번역하기|Dịch|Translate
모두 번역됐어요|Đã dịch hết|All translated
한글은 영상에 안 나와요. 아래 칸에 베트남어로 적어 주세요.|Chữ Hàn không hiện trong video. Hãy nhập tiếng Việt vào các ô bên dưới.|Korean does not appear in the video. Type the words for your video in the boxes below.
아직 안 바꿨어요|Chưa dịch|Not translated yet
마지막 점수판|Bảng điểm cuối|Final score board
끝날 때 노래방 점수 보여 주기|Hiện điểm karaoke lúc kết thúc|Show a karaoke score at the end
점수|Điểm|Score
틱톡용으로 만들기|Tạo video cho TikTok|Make it for TikTok
선명하게 1080p|Nét 1080p|Sharp 1080p
가볍게 720p|Nhẹ 720p|Light 720p
영상 만들기|Tạo video|Make the video
만드는 동안 화면을 켜 두세요.|Hãy để màn hình sáng trong lúc tạo.|Keep the screen on while it works.
아직 목소리를 다듬지 않아서, 다듬기부터 한 뒤 영상을 만들어요.|Giọng chưa được chỉnh, nên app sẽ chỉnh trước rồi mới tạo video.|The voice isn't tuned yet, so that happens first.
영상 칸에서 노래방 영상을 먼저 골라 주세요.|Hãy chọn video karaoke ở mục Video trước.|Choose a karaoke video in the Video tab first.
기기에 저장|Lưu vào máy|Save to device
올릴 때 쓸 글|Lời đăng kèm|Text for your post
글 복사|Chép lời đăng|Copy text
복사했어요|Đã chép|Copied
글을 골라 뒀어요. 복사해 주세요|Đã chọn sẵn, bạn hãy chép|Selected. Please copy it
이미 한글이 없어요.|Không còn chữ Hàn nào.|There is no Korean left.
저장한 영상은 틱톡 앱의 + 버튼, 업로드에서 고르면 돼요. 유명한 노래의 반주가 들어 있으면 틱톡이 소리를 끄거나 공개를 막을 수 있어요.|Mở TikTok, bấm nút +, chọn Tải lên rồi chọn video đã lưu. Nếu có nhạc nền của bài nổi tiếng, TikTok có thể tắt tiếng hoặc hạn chế video.|In TikTok press +, then Upload, and pick the saved video. If it contains the backing track of a famous song, TikTok may mute or restrict it.
쓰인 도구|Công cụ đã dùng|Tools used
목소리 분리: KUIELab-MDX-Net, Kim, Choi, Chung, Lee, Jung(MIT), 크기를 줄여 씀. 영상 저장: Mediabunny(MPL-2.0), FFmpeg AAC(LGPL-2.1). 계산: TensorFlow.js(Apache-2.0).|Tách giọng: KUIELab-MDX-Net, Kim, Choi, Chung, Lee, Jung (MIT), đã thu gọn. Lưu video: Mediabunny (MPL-2.0), FFmpeg AAC (LGPL-2.1). Tính toán: TensorFlow.js (Apache-2.0).|Voice separation: KUIELab-MDX-Net, Kim, Choi, Chung, Lee, Jung (MIT), size reduced. Video saving: Mediabunny (MPL-2.0), FFmpeg AAC (LGPL-2.1). Computing: TensorFlow.js (Apache-2.0).
그만두기|Hủy|Cancel
멈추는 중이에요|Đang dừng|Stopping
영상 여는 중|Đang mở video|Opening the video
이 기기에서는 미리보기 화면이 나오지 않지만 저장은 할 수 있어요.|Máy này không xem trước được hình nhưng vẫn lưu được.|This device can't show a preview, but you can still save.
이 영상에는 소리가 없어서 화면 꾸미기만 할 수 있어요.|Video này không có tiếng nên chỉ làm đẹp hình được.|This video has no sound, so only the picture can be edited.
이 기기가 읽지 못하는 영상 형식(H.265)이에요. 영상을 찍은 휴대폰에서 이 페이지를 열거나, 카메라 설정에서 "고효율 동영상"을 끄고 찍은 영상으로 해 주세요.|Máy này không đọc được định dạng H.265. Hãy mở trang này trên điện thoại đã quay, hoặc tắt "Video hiệu quả cao" trong cài đặt camera rồi quay lại.|This device can't read this format (H.265). Open this page on the phone that filmed it, or turn off "High efficiency video" in the camera settings and film again.
화면이 들어 있는 영상 파일을 골라 주세요.|Hãy chọn tệp video có hình.|Choose a file that contains video.
영상을 열지 못했어요. MP4나 MOV 영상으로 다시 골라 주세요.|Không mở được video. Hãy chọn lại tệp MP4 hoặc MOV.|Couldn't open the video. Try an MP4 or MOV file.
소리 꺼내는 중|Đang lấy âm thanh|Reading the sound
목소리 분리 준비|Chuẩn bị tách giọng|Getting ready to separate the voice
처음 한 번만 10MB를 받아요.|Chỉ tải 10MB lần đầu.|Downloads 10MB, the first time only.
목소리와 반주 나누는 중|Đang tách giọng và nhạc|Separating voice and music
첫 조각이 가장 오래 걸려요.|Phần đầu lâu nhất.|The first piece takes longest.
거의 다 됐어요.|Sắp xong rồi.|Almost done.
화면을 켜 두세요.|Hãy để màn hình sáng.|Keep the screen on.
목소리 분리에 필요한 파일을 받지 못해서 음량만 다듬었어요. 인터넷 연결을 확인하고 다시 눌러 주세요.|Không tải được tệp tách giọng nên chỉ chỉnh âm lượng. Hãy kiểm tra mạng rồi bấm lại.|The voice file did not load, so only the volume was adjusted. Check your connection and try again.
이 기기에서는 목소리와 반주를 나눌 수 없어서 음정은 그대로 두고 음량만 다듬었어요. 다른 휴대폰이나 컴퓨터에서 열어 보세요.|Máy này không tách được giọng và nhạc nên giữ nguyên cao độ, chỉ chỉnh âm lượng. Hãy thử trên điện thoại hoặc máy tính khác.|This device can't separate voice and music, so only the volume was adjusted. Try another phone or computer.
음정 살펴보는 중|Đang phân tích cao độ|Checking the pitch
이 부분에서는 노래하는 목소리를 찾지 못했어요. 노래하는 부분으로 옮겨 주세요.|Không tìm thấy giọng hát ở đoạn này. Hãy chuyển sang đoạn có hát.|No singing found in this part. Move to a part where you sing.
소리 섞는 중|Đang trộn âm thanh|Mixing the sound
목소리를 다듬지 못했어요. 부분을 짧게 줄여서 다시 해 보세요.|Không chỉnh được giọng. Hãy chọn đoạn ngắn hơn rồi thử lại.|Couldn't tune the voice. Try a shorter part.
소리를 바꾸지 못했어요. 다시 눌러 주세요.|Không đổi được âm thanh. Hãy bấm lại.|Couldn't change the sound. Press again.
원래 목소리 그대로예요. 음정을 맞추려면 영상 칸에서 부분을 다시 고르고 다듬어 주세요.|Đây là giọng gốc. Muốn chỉnh cao độ, hãy chọn lại đoạn ở mục Video rồi chỉnh giọng.|This is your original voice. To fix the pitch, pick the part again in the Video tab and tune it.
소리를 읽지 못했어요.|Không đọc được âm thanh.|Couldn't read the sound.
영상 만드는 중|Đang tạo video|Making the video
마무리하는 중|Đang hoàn tất|Finishing
이 브라우저는 MP4 영상을 만들지 못해요. 최신 크롬이나 사파리에서 열어 주세요.|Trình duyệt này không tạo được MP4. Hãy mở bằng Chrome hoặc Safari mới nhất.|This browser can't make MP4 videos. Open it in the latest Chrome or Safari.
영상을 만들다가 멈췄어요. 부분을 줄이거나 720p로 다시 해 보세요.|Đang tạo thì bị dừng. Hãy chọn đoạn ngắn hơn hoặc 720p rồi thử lại.|It stopped partway. Try a shorter part or 720p.
여기서는 저장 단추를 쓸 수 없어요. 위 영상을 길게 누르거나 오른쪽 단추로 눌러 저장해 보고, 안 되면 파일 버전을 받아 써 주세요.|Ở đây không dùng được nút lưu. Hãy nhấn giữ hoặc bấm chuột phải vào video để lưu, nếu không được thì dùng bản tệp.|The save button doesn't work here. Long-press or right-click the video to save it, or use the file version.
다운로드 폴더에 저장했어요. 이제 틱톡에서 올리면 돼요.|Đã lưu vào thư mục Tải xuống. Giờ đăng lên TikTok được rồi.|Saved to Downloads. Now upload it in TikTok.
저장할지 묻는 창에서 확인을 눌러 주세요.|Hãy bấm đồng ý ở cửa sổ hỏi lưu.|Confirm in the save window.
저장했어요. 이제 틱톡에서 올리면 돼요.|Đã lưu. Giờ đăng lên TikTok được rồi.|Saved. Now upload it in TikTok.
저장하지 않았어요. 다시 누르면 저장할 수 있어요.|Chưa lưu. Bấm lại để lưu.|Not saved. Press again to save.
파일이 너무 커요. 720p로 다시 만들어 주세요.|Tệp quá lớn. Hãy tạo lại ở 720p.|The file is too big. Make it again in 720p.
잠시 뒤에 다시 눌러 주세요.|Lát nữa bấm lại nhé.|Try again in a moment.
이 앱에서는 저장할 수 없어요. 크롬이나 컴퓨터에서 이 페이지를 열어 주세요.|Ứng dụng này không lưu được. Hãy mở trang bằng Chrome hoặc máy tính.|This app can't save files. Open this page in Chrome or on a computer.
자막 쓰는 중|Đang viết phụ đề|Writing captions
처음에는 AI를 써도 되는지 묻는 창이 나와요.|Lần đầu sẽ có cửa sổ hỏi cho phép dùng AI.|The first time, a window asks if AI may be used.
여기서는 새로 쓰기를 할 수 없어요. "다른 문구로 바꾸기"를 눌러 주세요.|Ở đây không viết mới được. Hãy bấm "Đổi câu khác".|New captions can't be written here. Press "Use other phrases".
AI를 쓰도록 허락하지 않아서 새로 쓰지 못했어요. 지금 자막은 그대로 쓸 수 있어요.|Bạn chưa cho phép dùng AI nên không viết mới được. Phụ đề hiện tại vẫn dùng được.|AI wasn't allowed, so nothing new was written. You can keep the current captions.
지금은 AI를 너무 많이 썼어요. 잠시 뒤에 다시 눌러 주세요.|AI đã được dùng quá nhiều. Lát nữa bấm lại nhé.|AI has been used too much for now. Try again later.
새로 쓰지 못했어요. 다시 누르거나 지금 자막을 그대로 써 주세요.|Không viết mới được. Bấm lại hoặc dùng phụ đề hiện tại.|Couldn't write new ones. Try again or keep the current captions.
여기서는 자동 번역을 쓸 수 없어요. 아래 칸에 직접 적어 주세요.|Ở đây không tự dịch được. Hãy tự điền vào các ô bên dưới.|Automatic translation isn't available here. Type it in the boxes below.
번역에 AI를 쓰도록 허락하지 않아서 멈췄어요. 새로 고친 뒤 허락하거나 직접 적어 주세요.|Bạn chưa cho phép AI dịch nên đã dừng. Tải lại trang rồi cho phép, hoặc tự điền.|Stopped because AI wasn't allowed to translate. Reload and allow it, or type it yourself.
지금은 번역을 너무 많이 썼어요. 잠시 뒤에 다시 누르거나 직접 적어 주세요.|Đã dịch quá nhiều. Lát nữa bấm lại hoặc tự điền.|Too many translations for now. Try later or type it yourself.
이 글은 번역하지 못했어요. 직접 적어 주세요.|Không dịch được đoạn này. Hãy tự điền.|Couldn't translate this. Please type it yourself.
번역하지 못했어요. 다시 누르거나 아래 칸에 직접 적어 주세요.|Không dịch được. Bấm lại hoặc tự điền vào ô bên dưới.|Couldn't translate. Try again or type it in the boxes below.
번역하지 못했어요. 다시 눌러 주세요.|Không dịch được. Hãy bấm lại.|Couldn't translate. Try again.
번역하는 중|Đang dịch|Translating
도|Đô|Do
도#|Đô#|Do#
레|Rê|Re
레#|Rê#|Re#
미|Mi|Mi
파|Fa|Fa
파#|Fa#|Fa#
솔|Son|Sol
솔#|Son#|Sol#
라|La|La
라#|La#|La#
시|Si|Ti`;
const DICT = Object.fromEntries(WORDS.trim().split('\n').map(l => { const [k, ...v] = l.split('|'); return [k, v]; }));
const LYRHINT = { ko: '첫 번째 소절\n두 번째 소절\n세 번째 소절', vi: 'Câu hát thứ nhất\nCâu hát thứ hai\nCâu hát thứ ba', en: 'First phrase\nSecond phrase\nThird phrase' };
const FORMS = [ // 숫자나 이름이 끼는 문구: [모양, 베트남어, 영어]. $1은 표에 있으면 번역하고, @1은 그대로 둔다
  [/^(\d+)초$/, '@1 giây', '@1s'], [/^(.+) \((\d+)초\)$/, '@1 (@2 giây)', '@1 (@2s)'],
  [/^(\d+)분쯤 남았어요\. 화면을 켜 두세요\.$/, 'Còn khoảng @1 phút. Hãy để màn hình sáng.', 'About @1 min left. Keep the screen on.'],
  [/^(\d+)초쯤 남았어요\. 화면을 켜 두세요\.$/, 'Còn khoảng @1 giây. Hãy để màn hình sáng.', 'About @1s left. Keep the screen on.'],
  [/^(\d+:\d\d) (.+)$/, '@1 $2', '@1 $2'], [/^(.+) 자막$/, 'Phụ đề: $1', 'Caption: $1'],
  [/^(\S+) 장조 \/ (\S+) 단조$/, '@1 trưởng / @2 thứ', '@1 major / @2 minor'],
  [/^(\S+) \((\S+)\)$/, '$1 (@2)', '$1 (@2)'], [/^(\S+) \((\S+)\), 그대로 둠$/, '$1 (@2), giữ nguyên', '$1 (@2), as sung'], [/^(\S+) \((\S+)\), 직접 바꿈$/, '$1 (@2), bạn đã đổi', '$1 (@2), changed by you'],
  [/^지금! (.*)$/s, 'Bấm! @1', 'Now! @1'], [/^(\d+)번째 줄 빠르게$/, 'Dòng @1 sớm hơn', 'Line @1 earlier'], [/^(\d+)번째 줄 느리게$/, 'Dòng @1 trễ hơn', 'Line @1 later'],
  [/^뜻: "(.*)" 한번 불러 봤어요\. 해시태그는.*$/s, 'Lời này nói rằng bạn hát thử bài "@1", kèm hashtag về karaoke và âm nhạc.', 'It says you tried singing "@1", with karaoke and music hashtags.'],
  [/^뜻: 노래방에서 한 곡 불러 봤어요\. 해시태그는.*$/, 'Lời này nói rằng bạn đi karaoke hát một bài, kèm hashtag về karaoke và âm nhạc.', 'It says you sang a song at karaoke, with karaoke and music hashtags.'],
  [/^걸린 시간: 목소리 나누기 (\d+)초\((.*)\), 영상 만들기 (\d+)초$/, 'Thời gian: tách giọng @1 giây (@2), tạo video @3 giây', 'Time taken: voice separation @1s (@2), video @3s'],
  [/^원문: (.*)$/s, 'Bản gốc: @1', 'Original: @1'],
];
const UIKEY = 'karaoke-web-ui', HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
let UI = 'vi'; try { const v = localStorage.getItem(UIKEY); if (v === 'ko' || v === 'en') UI = v; } catch { }
function T(s) {
  if (UI === 'ko' || !HANGUL.test(s)) return s; const n = UI === 'vi' ? 0 : 1, k = s.trim(); if (Object.hasOwn(DICT, k)) return DICT[k][n];
  for (const [re, ...v] of FORMS) { const m = re.exec(k); if (m) return v[n].replace(/([$@])(\d)/g, (_, c, i) => c === '$' ? T(m[i]) : m[i]); }
  console.warn('번역 없음', k); return s;
}
const uiSeen = new WeakMap(), uiAttrs = ['aria-label', 'placeholder'];
function uiText(n) { if (n.parentElement?.closest('[translate=no]')) return; let o = uiSeen.get(n); if (!o || n.data !== o.out) { if (!HANGUL.test(n.data)) return; o = { src: n.data }; uiSeen.set(n, o); } o.out = T(o.src); if (n.data !== o.out) n.data = o.out; }
function uiAttr(e, a) { const now = e.getAttribute(a); if (now == null || e.id === 'lyr' || e.closest('[translate=no]')) return; const m = uiSeen.get(e) || {}; uiSeen.set(e, m); let o = m[a]; if (!o || now !== o.out) { if (!HANGUL.test(now)) return; o = m[a] = { src: now }; } o.out = T(o.src); if (now !== o.out) e.setAttribute(a, o.out); }
function uiWalk(root) {
  if (root.nodeType === 3) return uiText(root); if (root.nodeType !== 1 || root.matches('script,style')) return;
  const w = document.createTreeWalker(root, 5, { acceptNode: n => n.nodeType === 1 && n.matches('script,style') ? 2 : 1 });
  for (let n = root; n; n = w.nextNode()) n.nodeType === 3 ? uiText(n) : uiAttrs.forEach(a => uiAttr(n, a));
}
function setUI(l) { UI = l; try { localStorage.setItem(UIKEY, l); } catch { } document.documentElement.lang = l; uiWalk(document.body); const y = document.getElementById('lyr'); if (y) y.placeholder = LYRHINT[l]; }
new MutationObserver(L => { for (const m of L) m.type === 'childList' ? m.addedNodes.forEach(uiWalk) : m.type === 'characterData' ? uiText(m.target) : uiAttr(m.target, m.attributeName); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: uiAttrs });
setUI(UI);

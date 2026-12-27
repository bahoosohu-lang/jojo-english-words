import { signOut } from "./gate";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, GraduationCap, Home,
  Headphones, LayoutDashboard, ListChecks, LogOut, MessageCircle, RotateCcw, Search, Star, Trophy, Volume2, X,
} from "lucide-react";
import {
  AdminDashboard, AuthPanel, BOOKLET, BOOKLET_BASE_ADDED_COUNT, BOOKLET_BASE_ORIGINAL_COUNT,
  BOOKLET_BASE_TOPIC_COUNT, BOOKLET_BASE_WORD_COUNT,
  BOOKLET_NEW_TOPIC_COUNT, BOOKLET_NEW_WORD_COUNT, BookletSection, CandidateDashboard, Chatroom, DemoPopup, SindhiSection,
  SINDHI_ITEM_COUNT, SINDHI_LESSON_COUNT,
  api, listCollection,
  type Candidate, type ChatMessage, type NotificationItem, type Session, type TestRecord,
} from "./sections";
import { VerbFormsSection, VERBS } from "./verbs";
import { ThousandWordsSection, THOUSAND_COUNT } from "./thousand";

/* ================= SPECIAL WORDS DATASET =================
   [level, category, topic, "English:سنڌي,English:سنڌي,..."]
   Level 1 = Class 6-8 · Level 2 = Class 9-10 · Level 3 = Class 11-12
   Level 4 = Job Test / Advanced (ASI, ASF, PST, JST, SST, CSS/PMS style)
   Only English + Sindhi (Sindhi Arabic script). Deduplicated below.
   Adjective word-families (-ly adverbs, -ness nouns), un- adjectives and
   re- verbs are generated from the curated bases further down.          */
type RawGroup = [number, string, string, string];
const GROUPS: RawGroup[] = [
  // ---------- LEVEL 1 : CLASS 6-8 ----------
  [1, "Verbs", "Exam Verbs", "Achieve:حاصل ڪرڻ,Allow:اجازت ڏيڻ,Analyse:تجزيو ڪرڻ,Answer:جواب ڏيڻ,Arrange:ترتيب ڏيڻ,Ask:پڇڻ,Attempt:ڪوشش ڪرڻ,Attend:حاضر ٿيڻ,Believe:يقين ڪرڻ,Build:ٺاهڻ,Carry:کڻڻ,Change:تبديل ڪرڻ,Check:جاچڻ,Choose:چونڊڻ,Collect:گڏ ڪرڻ,Compare:ڀيٽ ڪرڻ,Complete:مڪمل ڪرڻ,Connect:ڳنڍڻ,Consider:غور ڪرڻ,Contain:شامل هجڻ,Continue:جاري رکڻ,Count:ڳڻڻ,Cover:ڍڪڻ,Create:پيدا ڪرڻ,Decide:فيصلو ڪرڻ,Describe:بيان ڪرڻ,Design:ڊزائن ڪرڻ,Develop:ترقي ڪرڻ,Discover:دريافت ڪرڻ,Discuss:بحث ڪرڻ,Divide:ونڊڻ,Draw:چٽڻ,Edit:درست ڪرڻ,Explain:سمجهائڻ,Fill:ڀرڻ,Finish:ختم ڪرڻ,Follow:پيروي ڪرڻ,Form:شڪل ڏيڻ,Improve:بهتر ڪرڻ,Include:شامل ڪرڻ,Increase:وڌائڻ,Invent:ايجاد ڪرڻ,Join:شامل ٿيڻ,Learn:سکڻ,Measure:ماپڻ,Observe:مشاهدو ڪرڻ,Prepare:تيار ڪرڻ,Produce:پيدا ڪرڻ,Protect:بچائڻ,Provide:فراهم ڪرڻ"],
  [1, "Adjectives", "Describing Words", "Able:قابل,Active:سرگرم,Ancient:قديم,Available:دستياب,Beautiful:سهڻو,Brave:بهادر,Busy:مصروف,Calm:پرسڪون,Careful:محتاط,Certain:يقيني,Clear:واضح,Common:عام,Complete:مڪمل,Correct:درست,Dangerous:خطرناڪ,Different:مختلف,Difficult:ڏکيو,Easy:سولو,Equal:برابر,Even:هڪجهڙو,Exact:بلڪل درست,Famous:مشهور,Familiar:واقف,Favourite:پسنديده,Fresh:تازو,General:عام,Healthy:صحتمند,Helpful:مددگار,Honest:ايماندار,Important:اهم,Kind:مهربان,Known:ڄاتل,Local:مقامي,Lucky:خوش قسمت,Modern:جديد,Natural:قدرتي,Necessary:ضروري,Normal:معمول وارو,Perfect:ڪامل,Pleasant:خوشگوار,Popular:مقبول,Possible:ممڪن,Present:حاضر,Private:خانگي,Public:عوامي,Pure:خالص,Quick:تيز,Quiet:خاموش,Ready:تيار,Real:حقيقي,Regular:باقاعده"],
  [1, "General Special", "School & Society", "Ability:قابليت,Activity:سرگرمي,Advice:صلاح,Agriculture:زراعت,Behaviour:رويو,Benefit:فائدو,Challenge:چئلينج,Character:ڪردار,Community:برادري,Competition:مقابلو,Confidence:اعتماد,Culture:ثقافت,Custom:رسم,Danger:خطرو,Decision:فيصلو,Development:ترقي,Direction:رخ,Discipline:نظم ضبط,Discovery:دريافت,Education:تعليم,Effect:اثر,Environment:ماحول,Example:مثال,Experience:تجربو,Festival:ميلو,Future:مستقبل,History:تاريخ,Industry:صنعت,Information:معلومات,Invention:ايجاد,Knowledge:علم,Language:ٻولي,Leader:اڳواڻ,Library:ڪتب خانو,Method:طريقو,Opportunity:موقعو,Population:آبادي,Practice:مشق,Progress:ترقي,Purpose:مقصد,Quality:معيار,Reason:سبب,Research:تحقيق,Resource:وسيلو,Result:نتيجو,Safety:حفاظت,Society:سماج,Success:ڪاميابي,Tradition:روايت,Transport:ٽرانسپورٽ"],
  [1, "Science", "Science Terms", "Atom:ايٽم,Bacteria:بيڪٽيريا,Carbon:ڪاربن,Cell:خليو,Chemical:ڪيميائي,Climate:موسمي حالت,Earthquake:زلزلو,Electricity:بجلي,Element:عنصر,Energy:توانائي,Experiment:تجربو,Force:قوت,Fossil:پٿرايل باقيات,Gas:گئس,Gravity:ڪشش ثقل,Habitat:رهائش,Heat:گرمي,Laboratory:تجربيگاهه,Leaf:پن,Liquid:مائع,Magnet:مقناطيس,Matter:مادو,Mineral:معدنيات,Motion:حرڪت,Oxygen:آڪسيجن,Photosynthesis:ضيائي ترڪيب,Planet:سيارو,Plant:ٻوٽو,Pollution:گدلاڻ,Pressure:دٻاءُ,Recycling:ٻيهر استعمال,Root:پاڙ,Seed:ٻج,Solar:شمسي,Solid:ٺوس,Sound:آواز,Species:قسم,Stem:ٿڙ,Temperature:گرمي پد,Virus:وائرس,Volcano:آتش فشان,Water Cycle:پاڻيءَ جو چڪر"],
  [1, "Computer", "Computer Terms", "Browser:برائوزر,Click:ڪلڪ,Computer:ڪمپيوٽر,Cursor:ڪرسر,Data:ڊيٽا,Delete:ڊاهڻ,Desktop:ڊيسڪ ٽاپ,Device:آلو,Download:ڊائون لوڊ,Email:اي ميل,File:فائيل,Folder:فولڊر,Hardware:هارڊ ويئر,Icon:آئڪن,Internet:انٽرنيٽ,Keyboard:ڪي بورڊ,Laptop:ليپ ٽاپ,Memory:ياداشت,Monitor:مانيٽر,Mouse:مائوس,Network:نيٽ ورڪ,Password:ڳجهو لفظ,Printer:ڇاپيندڙ,Processor:پروسيسر,Program:پروگرام,Save:محفوظ ڪرڻ,Screen:اسڪرين,Search Engine:ڳولا وارو نظام,Software:سافٽ ويئر,Storage:ذخيرو,Upload:اپ لوڊ,Username:استعمال ڪندڙ جو نالو,Virus Scanner:وائرس جاچيندڙ,Website:ويب سائيٽ,Wireless:وائرليس"],
  [1, "Adverbs", "Adverbs", "Always:هميشه,Already:اڳ ئي,Almost:تقريبن,Also:به,Certainly:يقينن,Especially:خاص طور تي,Exactly:بلڪل,Finally:آخرڪار,Firstly:پهرين,Generally:عام طور تي,Here:هتي,Immediately:فورن,Just:صرف,Mainly:خاص ڪري,Maybe:شايد,Nearly:ويجهو,Never:ڪڏهن به نه,Now:هاڻي,Often:اڪثر,Only:رڳو,Perhaps:ممڪن آهي,Probably:غالبن,Quite:ڪافي,Rather:بلڪه,Really:واقعي,Recently:تازو,Sometimes:ڪڏهن ڪڏهن,Soon:جلد,Still:اڃا تائين,Suddenly:اوچتو,Then:پوءِ,There:اتي,Together:گڏجي,Too:به,Usually:عام طور,Very:گهڻو,Well:چڱيءَ طرح,Yesterday:ڪالهه"],
  [1, "General Special", "Islamiat & Pakistan Studies", "Allah:الله,Anthem:ترانو,Belief:عقيدو,Capital:گاديءَ جو هنڌ,Charity:خيرات,Citizen:شهري,Constitution:آئين,District:ضلعو,Faith:ايمان,Forgiveness:معافي,Freedom:آزادي,Government:حڪومت,Hajj:حج,Honesty:ايمانداري,Independence:آزادي,Indus:سنڌو درياهه,Islam:اسلام,Justice:انصاف,Kindness:مهرباني,Mercy:رحمت,Mosque:مسجد,Nation:قوم,Patience:صبر,Patriotism:حب الوطني,Peace:امن,Prayer:نماز,Prophet:نبي,Province:صوبو,Quran:قرآن,Ramadan:رمضان,Religion:مذهب,Truth:سچ,Unity:اتحاد,Worship:عبادت,Zakat:زڪوات"],
  [1, "Synonyms", "Synonym Words", "Begin:شروع ڪرڻ,Big:وڏو,Bright:روشن,Buy:خريد ڪرڻ,End:پڇاڙي,Fast:تيز,Finish Word:ختم,Glad:خوش,Happy:خوش,Help:مدد,Large:وڏو,Little:ٿورو,Look:ڏسڻ,Make:ٺاهڻ,Neat:صاف سٿرو,Quick Word:جلد,Quiet Word:خاموش,Rich:امير,Sad:اداس,Show:ڏيکارڻ,Shut:بند ڪرڻ,Smart:چالاڪ,Start:شروعات,Strong:مضبوط,Tiny:تمام ننڍو,Wealthy:دولتمند"],
  [1, "Antonyms", "Antonym Words", "Alive:جيئرو,Awake:جاڳيل,Backward:پوئتي,Below:هيٺ,Cheap:سستو,Clean:صاف,Closed:بند,Dark:اوندهو,Dead:مئل,Deep:گهرو,Dirty:ميرو,Dry:سڪو,Early:جلد,Empty:خالي,Expensive:مهانگو,False:ڪوڙو,Forward:اڳتي,Full:ڀريل,Hard:ڏکيو,Heavy:ڳرو,High:اوچو,Inside:اندر,Late:دير سان,Light:هلڪو,Long:ڊگهو,Low:هيٺاهون,Narrow:سوڙهو,Near:ويجهو,New:نئون,Old:پراڻو,Open:کليل,Outside:ٻاهر,Rough:کرو,Shallow:ٿورو گهرو,Short:ننڍو,Smooth:نرم,Soft:نرم,Thick:ٿلهو,Thin:پترو,True:سچو,Wet:آلو,Wide:ويڪرو,Young:نوجوان"],
  // ---------- LEVEL 2 : CLASS 9-10 ----------
  [2, "Verbs", "Board Exam Verbs", "Accept:قبول ڪرڻ,Accompany:گڏ وڃڻ,Add:شامل ڪرڻ,Admit:مڃڻ,Affect:اثر وجهڻ,Agree:متفق ٿيڻ,Announce:اعلان ڪرڻ,Apply:درخواست ڏيڻ,Appoint:مقرر ڪرڻ,Approach:ويجهو اچڻ,Argue:دليل ڏيڻ,Arrange Word:ترتيب,Assume:فرض ڪرڻ,Attach:ڳنڍڻ,Avoid:بچڻ,Behave:رويو رکڻ,Belong:تعلق هجڻ,Blame:الزام ڏيڻ,Borrow:اڌارو وٺڻ,Calculate:حساب ڪرڻ,Cancel:رد ڪرڻ,Cause:سبب ٿيڻ,Claim:دعويٰ ڪرڻ,Combine:ملائڻ,Command:حڪم ڏيڻ,Communicate:رابطو ڪرڻ,Complain:شڪايت ڪرڻ,Conduct:هلائڻ,Confirm:تصديق ڪرڻ,Connect Word:ڳنڍ,Consist:مشتمل هجڻ,Construct:تعمير ڪرڻ,Consult:صلاح وٺڻ,Control:ضابطو رکڻ,Convert:بدلائڻ,Cooperate:سهڪار ڪرڻ,Correct Word:درستي,Declare:اعلان ڪرڻ,Decrease:گهٽائڻ,Defend:دفاع ڪرڻ,Define:وضاحت ڪرڻ,Deliver:پهچائڻ,Demand:گهرج ڪرڻ,Depend:ڀاڙڻ,Destroy:تباهه ڪرڻ,Determine:معلوم ڪرڻ,Distribute:ورهائڻ,Divide Word:ونڊ,Encourage:همٿائڻ,Establish:قائم ڪرڻ"],
  [2, "Verbs", "More Exam Verbs", "Estimate:اندازو لڳائڻ,Examine:جاچڻ,Exchange:مٽائڻ,Exist:موجود هجڻ,Expand:ڦهلائڻ,Expect:اميد رکڻ,Express:اظهار ڪرڻ,Extend:وڌائڻ,Fail:ناڪام ٿيڻ,Fix:ٺيڪ ڪرڻ,Force Word:زور,Gather:گڏ ٿيڻ,Generate:پيدا ڪرڻ,Govern:حڪومت ڪرڻ,Guarantee:ضمانت ڏيڻ,Guide:رهنمائي ڪرڻ,Handle:سنڀالڻ,Happen:ٿيڻ,Identify:سڃاڻڻ,Ignore:نظر انداز ڪرڻ,Imagine:تصور ڪرڻ,Indicate:اشارو ڪرڻ,Inform:خبر ڏيڻ,Insist:زور ڀرڻ,Inspect:معائنو ڪرڻ,Inspire:جذبو ڏيارڻ,Introduce:تعارف ڪرائڻ,Invent Word:ايجاد,Invite:دعوت ڏيڻ,Involve:شامل ڪرڻ,Lead:اڳواڻي ڪرڻ,Manage:انتظام ڪرڻ,Mention:ذڪر ڪرڻ,Obtain:حاصل ڪرڻ,Occur:واقع ٿيڻ,Offer:پيش ڪرڻ,Operate:هلائڻ,Oppose:مخالفت ڪرڻ,Organise:منظم ڪرڻ,Perform:ڪارڪردگي ڏيکارڻ,Permit:اجازت ڏيڻ,Persuade:قائل ڪرڻ,Prevent:روڪڻ,Promote:واڌارو ڏيڻ,Prove:ثابت ڪرڻ,Publish:شايع ڪرڻ,Receive:وصول ڪرڻ,Recognize:سڃاڻڻ,Recommend:سفارش ڪرڻ,Reduce:گهٽ ڪرڻ"],
  [2, "Adjectives", "Board Adjectives", "Academic:تعليمي,Accurate:درست,Actual:حقيقي,Additional:اضافي,Adequate:ڪافي,Advanced:ترقي يافته,Alive Word:جيئرو,Annual:سالانو,Apparent:ظاهر,Appropriate:مناسب,Available Word:دستياب,Aware:واقف,Basic:بنيادي,Beneficial:فائديمند,Brief:مختصر,Capable:قابل,Central:مرڪزي,Chemical Word:ڪيميائي,Chief:مکيه,Civil:شهري,Complex:پيچيده,Confident:پراعتماد,Conscious:هوشيار,Consistent:هڪجهڙو رهندڙ,Constant:لاڳيتو,Convenient:سهولت وارو,Creative:تخليقي,Critical:تنقيدي,Cultural:ثقافتي,Current:موجوده,Daily:روزانو,Decent:شائسته,Definite:پڪو,Delicate:نازڪ,Dependent:ڀاڙيندڙ,Desperate:مايوس,Direct:سڌو,Distinct:الڳ,Diverse:متنوع,Effective:اثرائتو,Efficient:ڪارائتو,Essential:لازمي,Evident:واضح,Excellent:بهترين,Exciting:جوش ڏياريندڙ,Extreme:انتها وارو,Fair:منصفاڻو,Familiar Word:واقف,Favourable:موافق,Federal:وفاقي,Financial:مالي,Flexible:لچڪدار"],
  [2, "Adjectives", "More Adjectives", "Formal:رسمي,Former:اڳوڻو,Frequent:اڪثر ٿيندڙ,Fundamental:بنيادي,Generous:سخي,Genuine:اصلي,Global:عالمي,Grateful:شڪرگذار,Harmless:بي ضرر,Hostile:دشمني وارو,Humble:عاجز,Ideal:مثالي,Illegal:غير قانوني,Immediate:فوري,Impressive:اثر وارو,Independent:خودمختيار,Individual:انفرادي,Industrial:صنعتي,Initial:شروعاتي,Inner:اندروني,Innocent:بي گناهه,Intelligent:ذہين,Intense:شدت وارو,Internal:اندروني,International:بين الاقوامي,Legal:قانوني,Logical:منطقي,Loyal:وفادار,Major:وڏو,Manual:هٿ سان,Medical:طبي,Mental:ذهني,Military:فوجي,Minimum:گهٽ ۾ گهٽ,Minor:ننڍو,Multiple:ڪيترائي,Musical:موسيقي وارو,Mutual:باہمي,National:قومي,Negative:منفي,Noble:شريف,Normal Word:معمول,Obvious:واضح,Official:سرڪاري,Opposite:ابتو,Ordinary:عام,Organic:نامياتي,Original:اصل,Outer:ٻاهريون,Patient:صبر وارو,Peaceful:امن وارو"],
  [2, "General Special", "Board Exam Nouns", "Absence:غير حاضري,Account:حساب,Advantage:فائدو,Agreement:معاهدو,Ambition:عزم,Analysis:تجزيو,Appearance:ظاهري شڪل,Application:درخواست,Argument:دليل,Arrival:پهچڻ,Article:مضمون,Aspect:پهلو,Attempt Noun:ڪوشش,Attention:ڌيان,Attitude:لاڙو,Audience:ٻڌندڙ,Authority:اختيار,Average:سراسري,Award:انعام,Balance:توازن,Basis:بنياد,Battle:جنگ,Behaviour Noun:رويو,Belief Noun:عقيدو,Benefit Noun:فائدو,Budget:بجيٽ,Campaign:مهم,Candidate:اميدوار,Capacity:گنجائش,Category:درجو,Cause Noun:سبب,Ceremony:تقريب,Citizenship:شهريت,Conclusion:نتيجو,Condition:حالت,Conduct Noun:رويو,Conference:ڪانفرنس,Conflict:ٽڪراءُ,Connection:لاڳاپو,Consequence:نتيجو,Constitution Noun:آئين,Construction:تعمير,Content:مواد,Context:پسمنظر,Contract:ٺيڪو,Contribution:حصو,Control Noun:ضابطو,Cooperation:سهڪار,Courage:همت,Court:عدالت,Creation:تخليق,Crime:ڏوهه,Crisis:بحران"],
  [2, "General Special", "Society & Civics", "Culture Noun:ثقافت,Custom Noun:رسم,Damage:نقصان,Debate:بحث,Debt:قرض,Decade:ڏهاڪو,Decision Noun:فيصلو,Defence:دفاع,Defeat:شڪست,Degree:درجو,Demand Noun:گهرج,Democracy:جمهوريت,Department:کاتو,Departure:روانگي,Description:بيان,Desire:خواهش,Destruction:تباهي,Detail:تفصيل,Determination:پڪو ارادو,Difference:فرق,Difficulty:مشڪل,Direction Noun:رخ,Disadvantage:نقصان,Discipline Noun:نظم,Discovery Noun:دريافت,Disease:بيماري,Distance:فاصلو,Distribution:ورهاست,Division:ونڊ,Document:دستاويز,Duty:فرض,Economy:معيشت,Education Noun:تعليم,Election:چونڊ,Employment:روزگار,Enemy:دشمن,Energy Noun:توانائي,Equality:برابري,Equipment:سامان,Escape:ڀڄڻ,Event:واقعو,Evidence:ثبوت,Examination:امتحان,Expense:خرچ,Explanation:وضاحت,Expression:اظهار,Failure:ناڪامي,Fame:شهرت,Favour:احسان,Feature:خاصيت,Fiction:افسانو,Finance:ماليات,Freedom Noun:آزادي"],
  [2, "Science", "Physics Chemistry Biology", "Acceleration:تيزي,Acid:تيزاب,Atmosphere:فضا,Blood:رت,Bone:هڏو,Brain:دماغ,Circuit:سرڪٽ,Circulation:گردش,Compound:مرڪب,Current Science:ڪرنٽ,Density:گهاٽائي,Digestion:هاضمو,Disease Science:بيماري,Electron:اليڪٽران,Element Science:عنصر,Emission:اخراج,Energy Science:توانائي,Frequency:تعدد,Friction:رگڙ,Heart:دل,Immunity:مدافعت,Infection:انفيڪشن,Lens:لينس,Mass:ڪميت,Molecule:ماليڪيول,Momentum:مومينٽم,Muscle:مشڪ,Nervous:اعصابي,Neutron:نيوٽران,Nuclear:نيوڪليئر,Nutrition:غذا,Organ:عضوو,Pressure Science:دٻاءُ,Proton:پروٽان,Radiation:تابڪاري,Reaction:رد عمل,Reflection:عڪس,Refraction:انعطاف,Resistance:مزاحمت,Respiration:ساهه کڻڻ,Skeleton:ڍانچو,Solution:محلول,Thermal:حرارتي,Tissue:بافت,Vaccine:ٽڪو,Velocity:رفتار,Voltage:وولٽيج,Wave:لهر,Weight:وزن"],
  [2, "Synonyms", "Synonyms Class 9-10", "Abundant:گهڻو,Accurate Word:درست,Adequate Word:ڪافي,Admire:تعريف ڪرڻ,Admit Word:مڃڻ,Advance:اڳتي وڌڻ,Afraid:ڊنل,Aid:مدد,Alike:هڪجهڙو,Allow Word:اجازت,Ancient Word:قديم,Angry:ڪاوڙيل,Answer Word:جواب,Apparent Word:ظاهر,Approach Word:ويجهو,Argue Word:دليل,Arrival Word:پهچڻ,Assist:مدد ڪرڻ,Attempt Word:ڪوشش,Attract:ڇڪڻ,Avoid Word:بچڻ,Ban:پابندي,Battle Word:جنگ,Brave Word:بهادر,Brief Word:مختصر,Build Word:ٺاهڻ,Calm Word:پرسڪون,Capture:پڪڙڻ,Careful Word:محتاط,Cease:بند ڪرڻ,Certain Word:يقيني,Challenge Word:چئلينج,Choose Word:چونڊ,Clear Word:واضح,Collect Word:گڏ ڪرڻ,Common Word:عام,Complete Word:مڪمل,Conceal:لڪائڻ,Confident Word:پراعتماد,Consider Word:غور,Constant Word:لاڳيتو,Construct Word:تعمير,Continue Word:جاري,Courage Word:همت,Create Word:پيدا ڪرڻ,Cruel:ظالم,Danger Word:خطرو,Decide Word:فيصلو,Declare Word:اعلان,Defeat Word:شڪست,Delicate Word:نازڪ"],
  [2, "Antonyms", "Antonyms Class 9-10", "Accept Word:قبول,Active Word:سرگرم,Advance Word:اڳتي,Agree Word:متفق,Alive Antonym:جيئرو,Ancient Antonym:قديم,Arrive:پهچڻ,Ascend:چڙهڻ,Attack:حملو,Attract Word:ڇڪڻ,Awake Word:جاڳيل,Backward Word:پوئتي,Begin Word:شروع,Believe Word:يقين,Benefit Word:فائدو,Bold:بهادر,Borrow Word:اڌارو,Bright Word:روشن,Build Antonym:ٺاهڻ,Calm Antonym:پرسڪون,Capture Word:پڪڙڻ,Cheap Word:سستو,Clean Word:صاف,Clever:چالاڪ,Close Word:ويجهو,Combine Word:ملائڻ,Comfort:آرام,Complex Word:پيچيده,Conceal Word:لڪائڻ,Confident Antonym:پراعتماد,Connect Antonym:ڳنڍڻ,Construct Antonym:تعمير,Continue Antonym:جاري,Correct Antonym:درست,Courage Antonym:همت,Cruel Word:ظالم,Damage Word:نقصان,Danger Antonym:خطرو,Dark Word:اوندهو,Decrease Word:گهٽائڻ,Defeat Antonym:شڪست,Defend Word:دفاع,Delay:دير,Deliver Word:پهچائڻ,Demand Word:گهرج,Depart:روانو ٿيڻ,Descend:لهڻ,Destroy Word:تباهه,Develop Word:ترقي,Difficult Word:ڏکيو"],
  [2, "Computer", "Computer Class 9-10", "Algorithm:الگورٿم,Application Software:ايپليڪيشن سافٽ ويئر,Backup:بيڪ اپ,Bandwidth:بينڊوڊٿ,Binary:بائنري,Bluetooth:بلوٽوٿ,Byte:بائيٽ,Cloud:ڪلائوڊ,Compiler:ڪمپائلر,Cyber:سائبر,Database:ڊيٽابيس,Debug:غلطي سڌارڻ,Digital:ڊجيٽل,Domain:ڊومين,Encryption:ڳجهي ڪوڊ ۾ بدلائڻ,Firewall:فائر وال,Format:فارميٽ,Gigabyte:گيگا بائيٽ,Graphics:گرافڪس,Hacker:هيڪر,Interface:انٽرفيس,Login:لاگ ان,Malware:نقصانڪار سافٽ ويئر,Modem:موڊيم,Multimedia:ملٽي ميڊيا,Operating System:آپريٽنگ سسٽم,Pixel:پڪسل,Platform:پليٽ فارم,Programming:پروگرامنگ,Router:راؤٽر,Server:سرور,Spreadsheet:اسپريڊ شيٽ,Technology:ٽيڪنالاجي,Update:تازو ڪرڻ,Virtual:مجازي,Webpage:ويب پيج"],
  // ---------- LEVEL 3 : CLASS 11-12 ----------
  [3, "Verbs", "College Verbs", "Abandon:ڇڏي ڏيڻ,Abolish:ختم ڪرڻ,Absorb:جذب ڪرڻ,Accelerate:تيز ڪرڻ,Accommodate:جڳهه ڏيڻ,Accompany Word:گڏ وڃڻ,Accomplish:پورو ڪرڻ,Account For:سبب ٻڌائڻ,Accumulate:گڏ ڪرڻ,Acknowledge:مڃڻ,Acquire:حاصل ڪرڻ,Adapt:موافق ٿيڻ,Adjust:ٺيڪ ڪرڻ,Administer:انتظام هلائڻ,Advocate:وڪالت ڪرڻ,Allocate:مقرر ڪرڻ,Alter:بدلائڻ,Anticipate:اڳ ۾ اميد رکڻ,Appeal:اپيل ڪرڻ,Appreciate:قدر ڪرڻ,Approach Verb:ويجهو اچڻ,Approve:منظور ڪرڻ,Arise:اٿڻ,Assess:اندازو لڳائڻ,Assign:ڏيڻ,Associate:لاڳاپو رکڻ,Assume Verb:فرض ڪرڻ,Assure:يقين ڏيارڻ,Attain:حاصل ڪرڻ,Attribute:منسوب ڪرڻ,Authorize:اختيار ڏيڻ,Benefit Verb:فائدو وٺڻ,Classify:درجي بندي ڪرڻ,Collaborate:گڏجي ڪم ڪرڻ,Commence:شروع ڪرڻ,Commit:پابند ٿيڻ,Compensate:معاوضو ڏيڻ,Compile:گڏ ڪري ترتيب ڏيڻ,Comply:عمل ڪرڻ,Compose:لکڻ,Comprehend:سمجهڻ,Compromise:سمجهوتو ڪرڻ,Concentrate:ڌيان ڏيڻ,Conclude:نتيجو ڪڍڻ,Condemn:مذمت ڪرڻ,Confine:محدود رکڻ,Confront:سامهون ٿيڻ,Consent:رضامندي ڏيڻ,Conserve:محفوظ رکڻ,Consolidate:مضبوط ڪرڻ,Constitute:تشڪيل ڏيڻ,Consult Verb:صلاح وٺڻ,Consume:استعمال ڪرڻ"],
  [3, "Verbs", "Academic Verbs", "Contemplate:غور ڪرڻ,Contribute:حصو وجهڻ,Convey:پهچائڻ,Convince:قائل ڪرڻ,Coordinate:هم آهنگ ڪرڻ,Correspond:خط و ڪتابت ڪرڻ,Criticize:تنقيد ڪرڻ,Cultivate:پوکڻ,Debate Verb:بحث ڪرڻ,Decline:گهٽجڻ,Dedicate:وقف ڪرڻ,Defend Verb:دفاع ڪرڻ,Delegate:نمائندو مقرر ڪرڻ,Demonstrate:ڏيکارڻ,Denote:ظاهر ڪرڻ,Deny:انڪار ڪرڻ,Depict:تصوير ڪشي ڪرڻ,Derive:حاصل ڪرڻ,Deserve:حقدار هجڻ,Designate:نامزد ڪرڻ,Detect:ڳولي لهڻ,Determine Verb:معلوم ڪرڻ,Devote:وقف ڪرڻ,Differentiate:فرق ڪرڻ,Diminish:گهٽجڻ,Disclose:ظاهر ڪرڻ,Discriminate:امتياز ڪرڻ,Dismiss:برخاست ڪرڻ,Display:ڏيکارڻ,Dispose:اڇلائڻ,Distinguish:فرق ڪرڻ,Distribute Verb:ورهائڻ,Dominate:غالب ٿيڻ,Eliminate:ختم ڪرڻ,Embrace:ڳلي لڳائڻ,Emerge:ظاهر ٿيڻ,Emphasize:زور ڏيڻ,Employ:ملازم رکڻ,Enable:قابل بڻائڻ,Encounter:سامهون ٿيڻ,Endure:برداشت ڪرڻ,Enforce:لاڳو ڪرڻ,Engage:مصروف ٿيڻ,Enhance:وڌيڪ بهتر ڪرڻ,Ensure:يقيني بڻائڻ,Entail:شامل هجڻ,Establish Verb:قائم ڪرڻ,Evaluate:جائزو وٺڻ,Exceed:وڌي وڃڻ,Exclude:ڪڍي ڇڏڻ,Execute:عمل ۾ آڻڻ,Exhibit:نمائش ڪرڻ"],
  [3, "Adjectives", "College Adjectives", "Abstract:تجريدي,Academic Word:تعليمي,Accessible:پهچ وارو,Accurate Adj:درست,Adequate Adj:ڪافي,Administrative:انتظامي,Aggressive:جارحاڻو,Alleged:الزام هيٺ,Alternative:متبادل,Ambiguous:مبهم,Ambitious:عزم وارو,Analytical:تجزيي وارو,Apparent Adj:ظاهر,Appropriate Adj:مناسب,Arbitrary:من ماني,Artistic:فنڪاراڻو,Aspirant:اميدوار,Authentic:مستند,Automatic:خودڪار,Beneficial Adj:فائديمند,Biological:حياتياتي,Brief Adj:مختصر,Broad:ويڪرو,Capable Adj:قابل,Casual:غير رسمي,Cautious:محتاط,Central Adj:مرڪزي,Challenging:چئلينج وارو,Characteristic:خاصيت وارو,Civil Adj:شهري,Coherent:مربوط,Collective:اجتماعي,Commercial:تجارتي,Committed:پابند,Comparative:ڀيٽ وارو,Competent:قابل,Comprehensive:جامع,Compulsory:لازمي,Concrete:ٺوس,Confidential:ڳجهو,Conscious Adj:هوشيار,Conservative:قدامت پسند,Consistent Adj:هڪجهڙو,Constitutional:آئيني,Contemporary:هم عصر,Controversial:تڪراري,Convenient Adj:سهولت وارو,Conventional:روايتي,Cooperative:سهڪاري,Creative Adj:تخليقي,Critical Adj:تنقيدي,Crucial:انتها اهم"],
  [3, "Adjectives", "Advanced Adjectives", "Cultural Adj:ثقافتي,Curious:ڄاڻڻ جو شوقين,Current Adj:موجوده,Customary:رواجي,Decisive:فيصلاڪن,Defensive:دفاعي,Definite Adj:پڪو,Deliberate:ڄاڻي واڻي,Democratic:جمهوري,Dependent Adj:ڀاڙيندڙ,Desirable:گهربل,Desperate Adj:مايوس,Detailed:تفصيلي,Determined:پڪي ارادي وارو,Distinct Adj:الڳ,Distinguished:ممتاز,Diverse Adj:متنوع,Dominant:غالب,Dramatic:ڊرامائي,Due:واجب,Economic:معاشي,Effective Adj:اثرائتو,Efficient Adj:ڪارائتو,Elaborate:تفصيلي,Eligible:اهل,Eminent:مشهور,Emotional:جذباتي,Empirical:تجربي تي ٻڌل,Environmental:ماحولياتي,Equal Adj:برابر,Equivalent:برابر,Essential Adj:لازمي,Ethical:اخلاقي,Evident Adj:واضح,Exceptional:غير معمولي,Excessive:حد کان وڌيڪ,Exclusive:خاص,Executive:انتظامي,Exhaustive:مڪمل,Explicit:واضح طور,External:ٻاهريون,Extraordinary:غير معمولي,Favourable Adj:موافق,Feasible:ممڪن,Federal Adj:وفاقي,Flexible Adj:لچڪدار,Formal Adj:رسمي,Fragile:نازڪ,Frequent Adj:اڪثر,Fundamental Adj:بنيادي,Generous Adj:سخي"],
  [3, "General Special", "Literature & College", "Abstract Noun:تجريد,Aesthetic:جمالياتي,Allegory:تمثيل,Alliteration:هم آواز لفظ,Analysis Noun:تجزيو,Antagonist:مخالف ڪردار,Approach Noun:انداز,Argument Noun:دليل,Author:ليکڪ,Autobiography:پنهنجي زندگيءَ جي ڪهاڻي,Ballad:لوڪ گيت,Biography:سوانح,Character Noun:ڪردار,Climax:عروج,Comedy:مزاحيه,Concept:تصور,Conflict Noun:ٽڪراءُ,Context Noun:پسمنظر,Criticism:تنقيد,Dialogue:مڪالمو,Drama:ڊرامو,Elegy:مرثيو,Essay:مضمون,Fiction Noun:افسانو,Genre:صنف,Heroine:سورمي,Imagery:تصوير ڪشي,Irony:طنز,Legend:ڏند ڪٿا,Literature:ادب,Metaphor:استعارو,Mood:مزاج,Myth:اساطير,Narrative:بيانيا,Novel:ناول,Ode:قصيدو,Plot:ڪهاڻيءَ جو ڍانچو,Poet:شاعر,Poetry:شاعري,Principle:اصول,Prose:نثر,Protagonist:مکيه ڪردار,Resolution:حل,Rhyme:قافيو,Rhythm:تال,Satire:طنز,Simile:تشبيهه,Soliloquy:خود ڪلامي,Sonnet:سونٽ,Stanza:بند,Symbol:علامت,Theme:موضوع,Theory:نظريو,Tone:لهجو,Tragedy:الميو,Verse:بيت"],
  [3, "General Special", "Economics & Civics", "Accountability:جوابدهي,Administration:انتظاميه,Alliance:اتحاد,Authority Noun:اختيار,Budget Noun:بجيٽ,Capital:سرمايو,Consumer:صارف,Demand Economics:گهرج,Democracy Noun:جمهوريت,Diplomacy:سفارتڪاري,Discrimination:امتياز,Diversity:تنوع,Election Noun:چونڊ,Employment Noun:روزگار,Entrepreneurship:ڪاروباري شروعات,Equality Noun:برابري,Expense Noun:خرچ,Globalization:عالمگيريت,Governance:حڪمراني,Heritage:ورثو,Humanitarian:انساني همدردي وارو,Inequality:اڻ برابري,Inflation:مهانگائي,Innovation:نواڻ,Institution:ادارو,Investment:سيڙپڪاري,Labour:محنت,Loss:نقصان,Migration:لڏپلاڻ,Minister:وزير,Monopoly:اجاره داري,Parliament:پارليامينٽ,Policy:پاليسي,Profit:نفعو,Reform:سڌارو,Rural:ٻهراڙيءَ وارو,Sovereignty:خودمختياري,Supply:فراهمي,Tax:محصول,Tolerance:برداشت,Treaty:معاهدو,Unemployment:بيروزگاري,Urban:شهري آبادي وارو,Urbanization:شهري آباديءَ جي واڌ,Vote:ووٽ,Wage:اجورو,Welfare:ڀلائي"],
  [3, "Synonyms", "Synonyms Class 11-12", "Abandon Word:ڇڏي ڏيڻ,Abolish Word:ختم ڪرڻ,Abundant Syn:گهڻو,Accurate Syn:درست,Acquire Word:حاصل ڪرڻ,Admire Syn:تعريف,Adverse:ناڪاري,Advocate Word:وڪيل,Aid Syn:مدد,Alleviate:گهٽائڻ,Allocate Word:مقرر ڪرڻ,Alter Word:بدلائڻ,Ambiguous Word:مبهم,Ample:ڪافي کان وڌيڪ,Ancient Syn:قديم,Apparent Syn:ظاهر,Appreciate Word:قدر,Appropriate Syn:مناسب,Arduous:مشڪل,Arise Word:اٿڻ,Artificial:هٿرادو,Assess Word:اندازو,Assist Syn:مدد ڪرڻ,Attain Word:حاصل ڪرڻ,Authentic Word:مستند,Aware Syn:واقف,Ban Syn:پابندي,Beneficial Syn:فائديمند,Brief Syn:مختصر,Candid:صاف گو,Capable Syn:قابل,Capture Syn:پڪڙڻ,Cease Syn:بند ڪرڻ,Commence Word:شروع,Competent Word:قابل,Comprehend Word:سمجهڻ,Compulsory Word:لازمي,Conceal Syn:لڪائڻ,Concise:مختصر,Condemn Word:مذمت,Confident Syn:پراعتماد,Conspicuous:نمايان,Constant Syn:لاڳيتو,Contemplate Word:غور,Controversial Word:تڪراري,Conventional Word:روايتي,Cordial:دل سان,Crucial Word:انتها اهم,Cultivate Word:پوکڻ,Curious Word:شوقين,Debate Syn:بحث"],
  [3, "Antonyms", "Antonyms Class 11-12", "Abandon Ant:ڇڏڻ,Abolish Ant:ختم,Absent:غير حاضر,Abstract Ant:تجريدي,Accept Ant:قبول,Accessible Word:پهچ وارو,Accurate Ant:درست,Active Ant:سرگرم,Advance Ant:اڳتي,Adverse Word:ناڪاري,Agree Ant:متفق,Alleviate Word:گهٽائڻ,Ambiguous Ant:مبهم,Ample Word:گهڻو,Ancient Ant:قديم,Apparent Ant:ظاهر,Approve Word:منظور,Arduous Word:مشڪل,Artificial Word:هٿرادو,Ascend Ant:چڙهڻ,Assist Ant:مدد,Attract Ant:ڇڪڻ,Authentic Ant:مستند,Aware Ant:واقف,Ban Ant:پابندي,Beneficial Ant:فائديمند,Bold Ant:بهادر,Borrow Ant:اڌارو,Brave Ant:بهادر,Brief Ant:مختصر,Broad Word:ويڪرو,Calm Ant:پرسڪون,Candid Word:صاف گو,Capable Ant:قابل,Capture Ant:پڪڙڻ,Cautious Word:محتاط,Cease Ant:بند,Certain Ant:يقيني,Civil Ant:شهري,Clever Ant:چالاڪ,Coherent Word:مربوط,Collective Word:اجتماعي,Common Ant:عام,Competent Ant:قابل,Complex Ant:پيچيده,Comprehend Ant:سمجهڻ,Compulsory Ant:لازمي,Conceal Ant:لڪائڻ,Concise Word:مختصر,Condemn Ant:مذمت"],
  [3, "Science", "Science Class 11-12", "Biodiversity:حياتياتي تنوع,Chemical Science:ڪيميائي,Conservation:تحفظ,Ecosystem:ماحولياتي نظام,Emission Science:اخراج,Genetics:جينيات,Geology:ارضيات,Gravity Science:ڪشش,Hormone:هارمون,Hypothesis:مفروضو,Immunity Science:مدافعت,Magnetic:مقناطيسي,Metabolism:ميٽابولزم,Molecule Science:ماليڪيول,Nuclear Science:نيوڪليئر,Observation:مشاهدو,Organism:جاندار,Oxidation:آڪسيڊيشن,Photosynthesis Science:ضيائي ترڪيب,Physical:طبعي,Radiation Science:تابڪاري,Renewable:ٻيهر ٿيندڙ,Sustainable:پائيدار,Variable:متغير,Velocity Science:رفتار"],
  [3, "Adverbs", "Adverbs Class 11-12", "Abruptly:اوچتو,Absolutely:بلڪل,Accurately:درستيءَ سان,Actually:حقيقت ۾,Apparently:ظاهر طور,Appropriately:مناسب طور,Approximately:تقريبن,Briefly:مختصر طور,Certainly Adv:يقينن,Clearly:واضح طور,Commonly:عام طور,Completely:مڪمل طور,Consequently:نتيجي ۾,Considerably:ڪافي حد تائين,Constantly:لاڳيتو,Currently:هاڻي,Definitely:پڪ سان,Deliberately:ڄاڻي واڻي,Directly:سڌو سنئون,Effectively:اثرائتي نموني,Essentially:بنيادي طور,Eventually:آخرڪار,Evidently:واضح طور,Exactly Adv:بلڪل,Extremely:حد کان وڌيڪ,Finally Adv:آخرڪار,Formally:رسمي طور,Fortunately:خوشقسمتيءَ سان,Generally Adv:عام طور تي,Gradually:آهستي آهستي,Immediately Adv:فورن,Initially:شروع ۾,Largely:گهڻي حد تائين,Likely:ممڪن طور,Mainly Adv:خاص ڪري,Merely:رڳو,Naturally:قدرتي طور,Necessarily:ضروري طور,Obviously:واضح طور,Occasionally:ڪڏهن ڪڏهن,Originally:اصل ۾,Particularly:خاص طور,Previously:اڳ ۾,Primarily:بنيادي طور,Probably Adv:غالبن,Properly:صحيح نموني,Rapidly:تيزيءَ سان,Rarely:گهٽ ئي,Recently Adv:تازو,Regularly:باقاعدگيءَ سان"],
  // ---------- LEVEL 4 : JOB TEST / ADVANCED ----------
  [4, "Verbs", "Job Test Verbs", "Abandon Job:ڇڏي ڏيڻ,Abbreviate:مختصر ڪرڻ,Abduct:اغوا ڪرڻ,Abide:پابند رهڻ,Abolish Job:ختم ڪرڻ,Abscond:فرار ٿيڻ,Absorb Job:جذب ڪرڻ,Abstain:پر هيز ڪرڻ,Accelerate Job:تيز ڪرڻ,Accommodate Job:جڳهه ڏيڻ,Accomplish Job:پورو ڪرڻ,Accuse:الزام لڳائڻ,Achieve Job:حاصل ڪرڻ,Acknowledge Job:مڃڻ,Acquire Job:حاصل ڪرڻ,Acquit:بري ڪرڻ,Adapt Job:موافق ٿيڻ,Address Verb:خطاب ڪرڻ,Adjust Job:ٺيڪ ڪرڻ,Administer Job:انتظام هلائڻ,Admire Job:تعريف ڪرڻ,Admit Job:مڃڻ,Admonish:تنبيهه ڪرڻ,Adopt:اختيار ڪرڻ,Advocate Job:وڪالت ڪرڻ,Affect Job:اثر وجهڻ,Aggravate:وڌيڪ خراب ڪرڻ,Allocate Job:مقرر ڪرڻ,Alleviate Job:گهٽائڻ,Allot:ورهائي ڏيڻ,Alter Job:بدلائڻ,Amend:ترميم ڪرڻ,Analyse Job:تجزيو ڪرڻ,Announce Job:اعلان ڪرڻ,Anticipate Job:اڳ اميد رکڻ,Appeal Job:اپيل ڪرڻ,Appoint Job:مقرر ڪرڻ,Appreciate Job:قدر ڪرڻ,Approve Job:منظور ڪرڻ,Argue Job:دليل ڏيڻ,Arise Job:اٿڻ,Arrange Job:ترتيب ڏيڻ,Arrest:گرفتار ڪرڻ,Assassinate:قتل ڪرڻ,Assess Job:اندازو لڳائڻ,Assign Job:ڏيڻ,Assist Job:مدد ڪرڻ,Associate Job:لاڳاپو رکڻ,Assume Job:فرض ڪرڻ,Assure Job:يقين ڏيارڻ,Attain Job:حاصل ڪرڻ,Attempt Job:ڪوشش ڪرڻ,Attend Job:حاضر ٿيڻ,Attribute Job:منسوب ڪرڻ,Audit:حساب جاچڻ,Authorize Job:اختيار ڏيڻ,Avert:ٽارڻ,Avoid Job:بچڻ,Award Verb:انعام ڏيڻ,Ban Verb:پابندي لڳائڻ,Bargain:سودو ڪرڻ"],
  [4, "Verbs", "Advanced Verbs", "Betray:ڌوڪو ڏيڻ,Bewilder:حيران ڪرڻ,Blame Verb:الزام ڏيڻ,Boast:ڏيکاءُ ڪرڻ,Bribe:رشوت ڏيڻ,Broadcast:نشر ڪرڻ,Calculate Job:حساب ڪرڻ,Campaign Verb:مهم هلائڻ,Cancel Job:رد ڪرڻ,Capture Job:پڪڙڻ,Cater:ضرورت پوري ڪرڻ,Cause Verb:سبب ٿيڻ,Cease Job:بند ڪرڻ,Censor:سينسر ڪرڻ,Challenge Verb:چئلينج ڪرڻ,Charge Verb:الزام لڳائڻ,Cheat:ٺڳي ڪرڻ,Circulate:ڦهلائڻ,Cite:حوالو ڏيڻ,Claim Job:دعويٰ ڪرڻ,Clarify:واضح ڪرڻ,Classify Job:درجي بندي ڪرڻ,Coincide:هڪ وقت ٿيڻ,Collaborate Job:گڏجي ڪم ڪرڻ,Collapse:ڪري پوڻ,Commence Job:شروع ڪرڻ,Commit Job:پابند ٿيڻ,Communicate Job:رابطو ڪرڻ,Compel:مجبور ڪرڻ,Compensate Job:معاوضو ڏيڻ,Compile Job:ترتيب ڏيڻ,Complain Job:شڪايت ڪرڻ,Comply Job:عمل ڪرڻ,Compose Job:لکڻ,Comprehend Job:سمجهڻ,Compromise Job:سمجهوتو ڪرڻ,Conceal Job:لڪائڻ,Concede:مڃڻ,Concentrate Job:ڌيان ڏيڻ,Conclude Job:نتيجو ڪڍڻ,Condemn Job:مذمت ڪرڻ,Conduct Job:هلائڻ,Confess:اعتراف ڪرڻ,Confine Job:محدود رکڻ,Confirm Job:تصديق ڪرڻ,Confiscate:ضبط ڪرڻ,Confront Job:سامهون ٿيڻ,Consent Job:رضامندي ڏيڻ,Conserve Job:محفوظ رکڻ,Consider Job:غور ڪرڻ,Consolidate Job:مضبوط ڪرڻ,Constitute Job:تشڪيل ڏيڻ,Construct Job:تعمير ڪرڻ,Consult Job:صلاح وٺڻ,Consume Job:استعمال ڪرڻ,Contemplate Job:غور ڪرڻ,Contribute Job:حصو وجهڻ,Control Job:ضابطو رکڻ,Convey Job:پهچائڻ,Convict:ڏوهي قرار ڏيڻ,Convince Job:قائل ڪرڻ"],
  [4, "Adjectives", "Job Test Adjectives", "Abnormal:غير معمولي,Abrupt:اوچتو,Absent Job:غير حاضر,Abstract Job:تجريدي,Absurd:بي معنيٰ,Abundant Job:گهڻو,Accessible Job:پهچ وارو,Accidental:اتفاقي,Accurate Job:درست,Acute:تيز,Adequate Job:ڪافي,Adjacent:ڀرسان,Administrative Job:انتظامي,Adverse Job:ناڪاري,Aesthetic Job:جمالياتي,Aggressive Job:جارحاڻو,Agile:ڦڙتيلو,Alert:خبردار,Alleged Job:الزام هيٺ,Allied:اتحادي,Alternative Job:متبادل,Ambiguous Job:مبهم,Ambitious Job:عزم وارو,Ample Job:ڪافي کان وڌيڪ,Analytical Job:تجزيي وارو,Ancient Job:قديم,Annual Job:سالانو,Anonymous:گمنام,Apparent Job:ظاهر,Appropriate Job:مناسب,Arbitrary Job:من ماني,Arduous Job:مشڪل,Artificial Job:هٿرادو,Ashamed:شرمندو,Assertive:پڪي ڳالهه وارو,Attentive:ڌيان وارو,Authentic Job:مستند,Automatic Job:خودڪار,Available Job:دستياب,Aware Job:واقف,Awful:ڀيانڪ,Balanced:متوازن,Bare:اڳهاڙو,Barren:بنحر,Basic Job:بنيادي,Beneficial Job:فائديمند,Benign:نرم,Bewildered:حيران,Biased:طرفدار,Bitter:ڪڙو,Bizarre:عجيب,Bold Job:بهادر,Bound:پابند,Brief Job:مختصر,Brilliant:شاندار,Broad Job:ويڪرو,Brutal:ظالماڻو,Capable Job:قابل,Candid Job:صاف گو,Capricious:مزاجي,Casual Job:غير رسمي,Cautious Job:محتاط"],
  [4, "Adjectives", "CSS PMS Adjectives", "Central Job:مرڪزي,Certain Job:يقيني,Challenging Job:چئلينج وارو,Chronic:دائمي,Civil Job:شهري,Clumsy:اناڙي,Coherent Job:مربوط,Collective Job:اجتماعي,Commercial Job:تجارتي,Common Job:عام,Comparative Job:ڀيٽ وارو,Competent Job:قابل,Complex Job:پيچيده,Comprehensive Job:جامع,Compulsory Job:لازمي,Concrete Job:ٺوس,Confidential Job:ڳجهو,Confident Job:پراعتماد,Conscious Job:هوشيار,Conservative Job:قدامت پسند,Consistent Job:هڪجهڙو,Conspicuous Job:نمايان,Constant Job:لاڳيتو,Constitutional Job:آئيني,Contemporary Job:هم عصر,Content:مطمئن,Controversial Job:تڪراري,Convenient Job:سهولت وارو,Conventional Job:روايتي,Cooperative Job:سهڪاري,Cordial Job:دل سان,Corrupt:بدعنوان,Costly:مهانگو,Courageous:بهادر,Creative Job:تخليقي,Critical Job:تنقيدي,Crucial Job:انتها اهم,Cruel Job:ظالم,Cultural Job:ثقافتي,Cunning:مڪار,Curious Job:شوقين,Current Job:موجوده,Customary Job:رواجي,Decent Job:شائسته,Decisive Job:فيصلاڪن,Defensive Job:دفاعي,Definite Job:پڪو,Deliberate Job:ڄاڻي واڻي,Delicate Job:نازڪ,Democratic Job:جمهوري,Dense:گهاٽو,Dependent Job:ڀاڙيندڙ,Desirable Job:گهربل,Desperate Job:مايوس,Detailed Job:تفصيلي,Determined Job:پڪي ارادي وارو,Devoted:وقف ٿيل,Diligent:محنتي,Diplomatic:سفارتي,Direct Job:سڌو,Discreet:محتاط,Distinct Job:الڳ,Distinguished Job:ممتاز,Diverse Job:متنوع,Dominant Job:غالب,Dormant:سُتل,Dramatic Job:ڊرامائي,Dreadful:ڀيانڪ,Due Job:واجب,Eager:شوقين,Economic Job:معاشي,Effective Job:اثرائتو,Efficient Job:ڪارائتو,Elaborate Job:تفصيلي,Elastic:لچڪدار,Eligible Job:اهل,Eloquent:فصيح,Eminent Job:مشهور,Emotional Job:جذباتي,Empirical Job:تجربي تي ٻڌل,Empty Job:خالي,Enormous:تمام وڏو,Entire:سڄو,Environmental Job:ماحولياتي,Equal Job:برابر,Equivalent Job:برابر,Essential Job:لازمي,Ethical Job:اخلاقي,Evident Job:واضح,Exact Job:بلڪل درست,Exceptional Job:غير معمولي,Excessive Job:حد کان وڌيڪ,Exclusive Job:خاص,Executive Job:انتظامي,Exhaustive Job:مڪمل,Explicit Job:واضح,External Job:ٻاهريون,Extraordinary Job:غير معمولي,Faint:هلڪو,Fair Job:منصفاڻو,Familiar Job:واقف,Famous Job:مشهور,Fatal:جان ليوا,Favourable Job:موافق,Feasible Job:ممڪن,Federal Job:وفاقي,Fertile:زرخيز,Fierce:تيز,Financial Job:مالي,Firm:مضبوط,Flexible Job:لچڪدار,Fluent:رواني وارو,Formal Job:رسمي,Former Job:اڳوڻو,Fragile Job:نازڪ,Frank:صاف گو,Frequent Job:اڪثر,Fresh Job:تازو,Fundamental Job:بنيادي,Generous Job:سخي,Genuine Job:اصلي,Global Job:عالمي,Gloomy:اداس,Graceful:سهڻو,Grateful Job:شڪرگذار,Grave:سنجيده,Greedy:لالچي,Harmless Job:بي ضرر,Harsh:سخت,Hasty:جلدباز,Hazardous:خطرناڪ,Healthy Job:صحتمند,Helpful Job:مددگار,Hesitant:هٻڪندڙ,Honest Job:ايماندار,Honourable:عزت وارو,Hostile Job:دشمني وارو,Humble Job:عاجز,Humorous:مزاحيه,Ideal Job:مثالي,Idle:بيڪار,Ignorant:اڻ ڄاڻ,Illegal Job:غير قانوني,Illiterate:اڻ پڙهيل,Illustrious:مشهور,Immediate Job:فوري,Immense:تمام وڏو,Impartial:غير جانبدار,Impatient:بي صبر,Impressive Job:اثر وارو,Inadequate:ناڪافي,Inclined:لاڙو رکندڙ,Independent Job:خودمختيار,Indifferent:بي پرواهه,Individual Job:انفرادي,Industrial Job:صنعتي,Inevitable:اڻٽر,Inferior:گهٽ درجي وارو,Infinite:لامحدود,Influential:اثر وارو,Initial Job:شروعاتي,Innocent Job:بي گناهه,Innovative:نواڻ وارو,Intense Job:شدت وارو,Internal Job:اندروني,International Job:بين الاقوامي,Intolerant:برداشت نه ڪندڙ,Intricate:پيچيده,Invincible:ناقابل شڪست,Irrelevant:بي لاڳاپو,Jealous:حسد وارو,Joint:گڏيل,Judicial:عدالتي,Just:منصف,Keen:شوقين,Kind Job:مهربان,Known Job:ڄاتل,Lawful:قانوني,Legal Job:قانوني,Legitimate:جائز,Liberal:آزاد خيال,Likely Job:ممڪن,Limited:محدود,Literary:ادبي,Lively:زنده دل,Local Job:مقامي,Logical Job:منطقي,Lonely:اڪيلو,Loyal Job:وفادار,Magnificent:شاندار,Major Job:وڏو,Manual Job:هٿ سان,Marginal:حاشيي وارو,Mature:پڪو,Maximum:وڌ ۾ وڌ,Meagre:ٿورو,Medical Job:طبي,Mental Job:ذهني,Merciless:بي رحم,Mere:رڳو,Mighty:طاقتور,Mild:نرم,Military Job:فوجي,Minimum Job:گهٽ ۾ گهٽ,Minor Job:ننڍو,Miserable:ڏکيو,Moderate:وچولو,Modest:عاجز,Moral:اخلاقي,Mortal:فاني,Multiple Job:ڪيترائي,Mutual Job:باہمي,Narrow Job:سوڙهو,National Job:قومي,Natural Job:قدرتي,Necessary Job:ضروري,Negative Job:منفي,Negligent:غافل,Noble Job:شريف,Normal Job:معمول,Notable:قابل ذڪر,Notorious:بدنام,Obedient:فرمانبردار,Objective:غير جانبدار,Obligatory:لازمي,Obscure:غير واضح,Obsolete:پراڻو,Obvious Job:واضح,Occasional:ڪڏهن ڪڏهن ٿيندڙ,Official Job:سرڪاري,Opposite Job:ابتو,Ordinary Job:عام,Organic Job:نامياتي,Original Job:اصل,Outstanding:نمايان,Overall:مجموعي,Patient Job:صبر وارو,Patriotic:حب وطن,Peaceful Job:امن وارو,Peculiar:عجيب,Permanent:مستقل,Persistent:لاڳيتو,Personal:ذاتي,Pertinent:لاڳاپيل,Physical Job:طبعي,Plentiful:گهڻو,Polite:ادب وارو,Political:سياسي,Popular Job:مقبول,Positive:مثبت,Possible Job:ممڪن,Powerful:طاقتور,Practical:عملي,Precious:قيمتي,Precise:بلڪل درست,Predominant:غالب,Preferable:بهتر,Present Job:حاضر,Previous:اڳوڻو,Primary:بنيادي,Principal:مکيه,Prior:اڳوڻو,Private Job:خانگي,Probable:ممڪن,Productive:پيداواري,Professional:پيشه ورانه,Profitable:نفعي وارو,Profound:گهرو,Prominent:نمايان,Proper:صحيح,Prosperous:خوشحال,Proud:فخر وارو,Prudent:ڏاهو,Public Job:عوامي,Punctual:وقت جو پابند,Pure Job:خالص,Qualified:قابل,Quick Job:تيز,Quiet Job:خاموش,Radical:بنيادي تبديلي وارو,Rapid:تيز,Rare:ناياب,Rational:منطقي,Ready Job:تيار,Real Job:حقيقي,Reasonable:مناسب,Recent:تازو,Reckless:بي پرواهه,Regular Job:باقاعده,Relevant:لاڳاپيل,Reliable:ڀروسي جوڳو,Reluctant:نه چاهيندڙ,Remarkable:قابل ذڪر,Remote:پري,Repeated:بار بار,Representative:نمائندو,Responsible:ذميوار,Restricted:محدود,Rich Job:امير,Rigid:سخت,Rigorous:سخت محنت وارو,Risky:خطري وارو,Royal:شاهي,Rude:بدتميز,Rural Job:ٻهراڙيءَ وارو,Sacred:مقدس,Safe:محفوظ,Satisfactory:اطمينان بخش,Scarce:گهٽ ملندڙ,Scientific:سائنسي,Secret:ڳجهو,Secure:محفوظ,Sensitive:حساس,Serious:سنجيده,Severe:سخت,Shallow Job:ٿورو گهرو,Significant:وڏي اهميت وارو,Silent:خاموش,Similar:هڪجهڙو,Simple:سادو,Sincere:مخلص,Skilful:ماهر,Smooth Job:نرم,Social:سماجي,Sole:اڪيلو,Solid Job:ٺوس,Sophisticated:ترقي يافته,Sound:صحيح,Special:خاص,Specific:مخصوص,Stable:مستحڪم,Steady:ثابت قدم,Strict:سخت,Strong Job:مضبوط,Stubborn:ضدي,Subsequent:پوءِ وارو,Substantial:ڪافي,Subtle:باريڪ,Successful:ڪامياب,Sudden:اوچتو,Suitable:مناسب,Superior:بهتر,Supreme:اعليٰ,Suspicious:شڪي,Sustainable Job:پائيدار,Sympathetic:همدرد,Talented:قابل,Technical:ٽيڪنيڪي,Temporary:عارضي,Tender:نرم,Tense:ڇڪتاڻ وارو,Thorough:مڪمل,Thoughtful:سوچيندڙ,Tidy:صاف سٿرو,Tolerant:برداشت وارو,Traditional:روايتي,Tragic:الميي وارو,Transparent:شفاف,Tremendous:تمام وڏو,True Job:سچو,Trustworthy:ڀروسي جوڳو,Typical:عام,Ultimate:آخري ۽ بنيادي,Unanimous:متفق,Uncertain:غير يقيني,Unfair:غير منصفاڻو,Unique:منفرد,Universal:عالمگير,Unknown:اڻ ڄاتل,Unlikely:گهٽ ممڪن,Unnecessary:غير ضروري,Unpleasant:اڻ وڻندڙ,Unstable:غير مستحڪم,Unusual:غير معمولي,Urban Job:شهري آبادي وارو,Urgent:فوري,Useful:ڪارائتو,Usual:معمول وارو,Utmost:انتها,Vague:مبهم,Valid:درست,Valuable:قيمتي,Variable Job:متغير,Various:مختلف قسمن جا,Vast:وڏو,Verbal:زباني,Victorious:ڪامياب,Vigorous:طاقتور,Violent:تشدد وارو,Virtual Job:مجازي,Visible:نظر ايندڙ,Vital:انتها اهم,Vivid:روشن,Voluntary:رضاڪاراڻو,Vulnerable:ڪمزور,Warm:گرم,Weak:ڪمزور,Wealthy Job:دولتمند,Welcome:ڀليڪار وارو,Widespread:ڦهليل,Willing:رضامند,Wise:ڏاهو,Witty:حاضر جواب,Wonderful:شاندار,Worthy:حقدار,Zealous:جوش وارو"],
  [4, "Synonyms", "Synonyms Job Test", "Abandon Syn:ڇڏي ڏيڻ,Abbreviate Word:مختصر ڪرڻ,Abduct Word:اغوا ڪرڻ,Abide Word:پابند رهڻ,Abolish Syn:ختم ڪرڻ,Abscond Word:فرار ٿيڻ,Absorb Syn:جذب ڪرڻ,Abstain Word:پر هيز ڪرڻ,Absurd Word:بي معنيٰ,Abundant Syn Job:گهڻو,Accelerate Syn:تيز ڪرڻ,Accidental Word:اتفاقي,Accommodate Syn:جڳهه ڏيڻ,Accomplish Syn:پورو ڪرڻ,Accumulate Word:گڏ ڪرڻ,Accurate Syn Job:درست,Accuse Word:الزام لڳائڻ,Achieve Syn:حاصل ڪرڻ,Acknowledge Syn:مڃڻ,Acquire Syn:حاصل ڪرڻ,Acquit Word:بري ڪرڻ,Acute Word:تيز,Adapt Syn:موافق ٿيڻ,Adequate Syn Job:ڪافي,Adjacent Word:ڀرسان,Adjust Syn:ٺيڪ ڪرڻ,Administer Syn:انتظام هلائڻ,Admire Syn Job:تعريف,Admit Syn:مڃڻ,Admonish Word:تنبيهه,Adverse Syn:ناڪاري,Advocate Syn:وڪيل,Aesthetic Syn:جمالياتي,Affect Syn:اثر,Aggravate Word:خراب ڪرڻ,Aggressive Syn:جارحاڻو,Agile Word:ڦڙتيلو,Aid Syn Job:مدد,Alert Word:خبردار,Alleviate Syn:گهٽائڻ,Allocate Syn:مقرر ڪرڻ,Allot Word:ورهائي ڏيڻ,Alter Syn:بدلائڻ,Ambiguous Syn:مبهم,Ambitious Syn:عزم وارو,Amend Word:ترميم,Ample Syn:گهڻو,Analyse Syn:تجزيو,Ancient Syn Job:قديم,Announce Syn:اعلان,Anonymous Word:گمنام,Anticipate Syn:اڳ اميد,Apparent Syn Job:ظاهر,Appeal Syn:اپيل,Appoint Syn:مقرر ڪرڻ,Appreciate Syn:قدر,Appropriate Syn Job:مناسب,Approve Syn:منظور,Arbitrary Syn:من ماني,Arduous Syn:مشڪل,Argue Syn:دليل,Arise Syn:اٿڻ,Arrange Syn:ترتيب,Arrest Word:گرفتار,Artificial Syn:هٿرادو,Assertive Word:پڪي ڳالهه,Assess Syn:اندازو,Assign Syn:ڏيڻ,Assist Syn Job:مدد,Associate Syn:لاڳاپو,Assume Syn:فرض,Assure Syn:يقين ڏيارڻ,Attain Syn:حاصل ڪرڻ,Attentive Word:ڌيان وارو,Attempt Syn:ڪوشش,Attend Syn:حاضر,Attribute Syn:منسوب,Audit Word:حساب جاچڻ,Authentic Syn:مستند,Authorize Syn:اختيار ڏيڻ,Automatic Syn:خودڪار,Available Syn:دستياب,Avert Word:ٽارڻ,Avoid Syn:بچڻ,Aware Syn Job:واقف,Awful Word:ڀيانڪ,Ban Syn Job:پابندي,Bargain Word:سودو,Barren Word:بنحر,Basic Syn:بنيادي,Battle Syn:جنگ,Beneficial Syn Job:فائديمند,Benign Word:نرم,Betray Word:ڌوڪو,Bewilder Word:حيران,Biased Word:طرفدار,Bitter Word:ڪڙو,Bizarre Word:عجيب,Blame Syn:الزام,Boast Word:ڏيکاءُ,Bold Syn:بهادر,Borrow Syn:اڌارو,Brave Syn:بهادر,Bribe Word:رشوت,Brief Syn Job:مختصر,Brilliant Word:شاندار,Broad Syn:ويڪرو,Broadcast Word:نشر,Brutal Word:ظالماڻو,Build Syn:ٺاهڻ,Calculate Syn:حساب,Calm Syn Job:پرسڪون,Campaign Syn:مهم,Cancel Syn:رد ڪرڻ,Candid Syn:صاف گو,Capable Syn Job:قابل,Capture Syn Job:پڪڙڻ,Casual Syn:غير رسمي,Cater Word:ضرورت پوري,Cause Syn:سبب,Cautious Syn:محتاط,Cease Syn Job:بند,Censor Word:سينسر,Central Syn:مرڪزي,Certain Syn:يقيني,Challenge Syn Job:چئلينج,Charge Syn:الزام,Cheat Word:ٺڳي,Chronic Word:دائمي,Circulate Word:ڦهلائڻ,Cite Word:حوالو,Claim Syn:دعويٰ,Clarify Word:واضح,Classify Syn:درجي بندي,Clean Syn:صاف,Clever Syn:چالاڪ,Clumsy Word:اناڙي,Coherent Syn:مربوط,Coincide Word:هڪ وقت,Collaborate Syn:گڏجي ڪم,Collapse Word:ڪري پوڻ,Collective Syn:اجتماعي,Commence Syn:شروع,Commercial Syn:تجارتي,Commit Syn:پابند,Common Syn:عام,Communicate Syn:رابطو,Comparative Syn:ڀيٽ,Compel Word:مجبور,Compensate Syn:معاوضو,Competent Syn:قابل,Compile Syn:ترتيب,Complain Syn:شڪايت,Complex Syn:پيچيده,Comply Syn:عمل,Compose Syn:لکڻ,Comprehend Syn:سمجهڻ,Comprehensive Syn:جامع,Compromise Syn:سمجهوتو,Compulsory Syn:لازمي,Conceal Syn Job:لڪائڻ,Concede Word:مڃڻ,Concentrate Syn:ڌيان,Concise Syn:مختصر,Conclude Syn:نتيجو,Concrete Syn:ٺوس,Condemn Syn:مذمت,Conduct Syn:هلائڻ,Confess Word:اعتراف,Confidential Syn:ڳجهو,Confident Syn Job:پراعتماد,Confine Syn:محدود,Confirm Syn:تصديق,Confiscate Word:ضبط,Confront Syn:سامهون,Consent Syn:رضامندي,Conservative Syn:قدامت پسند,Conserve Syn:محفوظ,Consider Syn:غور,Consistent Syn:هڪجهڙو,Consolidate Syn:مضبوط,Conspicuous Syn:نمايان,Constant Syn Job:لاڳيتو,Constitute Syn:تشڪيل,Constitutional Syn:آئيني,Construct Syn:تعمير,Consult Syn:صلاح,Consume Syn:استعمال,Contemporary Syn:هم عصر,Content Word:مطمئن,Contemplate Syn:غور,Contribute Syn:حصو,Control Syn:ضابطو,Controversial Syn:تڪراري,Convenient Syn:سهولت,Conventional Syn:روايتي,Convey Syn:پهچائڻ,Convict Word:ڏوهي,Convince Syn:قائل,Cooperative Syn:سهڪاري,Cordial Syn:دل سان,Corrupt Word:بدعنوان,Costly Word:مهانگو,Courage Syn Job:همت,Courageous Word:بهادر,Creative Syn:تخليقي,Critical Syn:تنقيدي,Crucial Syn Job:انتها اهم,Cruel Syn:ظالم,Cultivate Syn:پوکڻ,Cultural Syn:ثقافتي,Cunning Word:مڪار,Curious Syn:شوقين,Current Syn:موجوده,Customary Syn:رواجي,Damage Syn:نقصان,Debate Syn Job:بحث,Decent Syn:شائسته,Decisive Syn:فيصلاڪن,Declare Syn:اعلان,Decline Word:گهٽجڻ,Dedicate Word:وقف,Defeat Syn Job:شڪست,Defend Syn:دفاع,Defensive Syn:دفاعي,Definite Syn:پڪو,Delay Syn:دير,Delegate Word:نمائندو,Deliberate Syn:ڄاڻي واڻي,Delicate Syn Job:نازڪ,Deliver Syn:پهچائڻ,Demand Syn Job:گهرج,Democratic Syn:جمهوري,Demonstrate Word:ڏيکارڻ,Dense Word:گهاٽو,Denote Word:ظاهر,Depart Syn:روانو,Depend Syn:ڀاڙڻ,Depict Word:تصوير ڪشي,Derive Word:حاصل,Descend Syn:لهڻ,Deserve Word:حقدار,Designate Word:نامزد,Desirable Syn:گهربل,Desperate Syn:مايوس,Destroy Syn:تباهه,Detailed Syn:تفصيلي,Detect Word:ڳولي لهڻ,Determined Syn:پڪي ارادي,Determine Syn:معلوم,Develop Syn:ترقي,Devoted Word:وقف ٿيل,Devote Word:وقف,Differentiate Word:فرق,Difficult Syn:ڏکيو,Diligent Word:محنتي,Diminish Word:گهٽجڻ,Diplomatic Word:سفارتي,Direct Syn:سڌو,Disclose Word:ظاهر,Discriminate Word:امتياز,Discreet Word:محتاط,Dismiss Word:برخاست,Display Word:ڏيکارڻ,Dispose Word:اڇلائڻ,Distinct Syn:الڳ,Distinguished Syn:ممتاز,Distinguish Word:فرق,Distribute Syn:ورهائڻ,Diverse Syn:متنوع,Dominant Syn:غالب,Dominate Word:غالب ٿيڻ,Dormant Word:سُتل,Dramatic Syn:ڊرامائي,Dreadful Word:ڀيانڪ,Due Syn:واجب,Eager Word:شوقين,Economic Syn:معاشي,Effective Syn:اثرائتو,Efficient Syn:ڪارائتو,Elaborate Syn:تفصيلي,Elastic Word:لچڪدار,Eligible Syn:اهل,Eliminate Word:ختم,Elaborate Syn Job:تفصيلي,Eloquent Word:فصيح,Embrace Word:ڳلي لڳائڻ,Emerge Word:ظاهر ٿيڻ,Eminent Syn:مشهور,Emotional Syn:جذباتي,Emphasize Word:زور,Employ Word:ملازم,Empty Syn:خالي,Enable Word:قابل بڻائڻ,Encounter Word:سامهون,Endure Word:برداشت,Enforce Word:لاڳو,Engage Word:مصروف,Enhance Word:بهتر,Enormous Word:تمام وڏو,Ensure Word:يقيني,Entail Word:شامل,Entire Word:سڄو,Environmental Syn:ماحولياتي,Equal Syn:برابر,Equivalent Syn:برابر,Essential Syn:لازمي,Establish Syn:قائم,Estimate Word:اندازو,Ethical Syn:اخلاقي,Evaluate Word:جائزو,Evident Syn:واضح,Exact Syn:بلڪل درست,Examine Syn:جاچڻ,Exceed Word:وڌي وڃڻ,Exceptional Syn:غير معمولي,Excessive Syn:حد کان وڌيڪ,Exchange Word:مٽائڻ,Exclude Word:ڪڍي ڇڏڻ,Exclusive Syn:خاص,Execute Word:عمل,Executive Syn:انتظامي,Exhibit Word:نمائش,Exist Word:موجود,Expand Word:ڦهلائڻ,Expect Word:اميد,Express Word:اظهار,Extend Word:وڌائڻ,External Syn:ٻاهريون,Extraordinary Syn:غير معمولي,Faint Word:هلڪو,Fair Syn:منصفاڻو,Familiar Syn:واقف,Famous Syn:مشهور,Fatal Word:جان ليوا,Favourable Syn:موافق,Feasible Syn:ممڪن,Federal Syn:وفاقي,Fertile Word:زرخيز,Fierce Word:تيز,Financial Syn:مالي,Firm Word:مضبوط,Fix Word:ٺيڪ,Flexible Syn:لچڪدار,Fluent Word:رواني,Force Syn:زور,Formal Syn:رسمي,Former Syn:اڳوڻو,Fragile Syn:نازڪ,Frank Word:صاف گو,Frequent Syn:اڪثر,Fresh Syn:تازو,Fundamental Syn:بنيادي,Gather Word:گڏ ٿيڻ,Generate Word:پيدا,Generous Syn:سخي,Genuine Syn:اصلي,Global Syn:عالمي,Gloomy Word:اداس,Govern Word:حڪومت,Graceful Word:سهڻو,Grateful Syn:شڪرگذار,Grave Word:سنجيده,Greedy Word:لالچي,Guarantee Word:ضمانت,Guide Word:رهنمائي,Handle Word:سنڀالڻ,Happen Word:ٿيڻ,Harmless Syn:بي ضرر,Harsh Word:سخت,Hasty Word:جلدباز,Hazardous Word:خطرناڪ,Healthy Syn:صحتمند,Helpful Syn:مددگار,Hesitant Word:هٻڪندڙ,Honest Syn:ايماندار,Honourable Word:عزت وارو,Hostile Syn:دشمني,Humble Syn:عاجز,Humorous Word:مزاحيه,Ideal Syn:مثالي,Identify Word:سڃاڻڻ,Idle Word:بيڪار,Ignorant Word:اڻ ڄاڻ,Ignore Word:نظر انداز,Illegal Syn:غير قانوني,Illiterate Word:اڻ پڙهيل,Illustrious Word:مشهور,Imagine Word:تصور,Immediate Syn:فوري,Immense Word:تمام وڏو,Impartial Word:غير جانبدار,Impatient Word:بي صبر,Impressive Syn:اثر,Inadequate Word:ناڪافي,Inclined Word:لاڙو,Independent Syn:خودمختيار,Indicate Word:اشارو,Indifferent Word:بي پرواهه,Individual Syn:انفرادي,Industrial Syn:صنعتي,Inevitable Word:اڻٽر,Inferior Word:گهٽ درجو,Infinite Word:لامحدود,Inform Word:خبر,Influential Word:اثر,Initial Syn:شروعاتي,Innocent Syn:بي گناهه,Innovative Word:نواڻ,Insist Word:زور,Inspect Word:معائنو,Inspire Word:جذبو,Intense Syn:شدت,Internal Syn:اندروني,International Syn:بين الاقوامي,Introduce Word:تعارف,Intolerant Word:برداشت نه,Intricate Word:پيچيده,Invent Syn:ايجاد,Invite Word:دعوت,Invincible Word:ناقابل شڪست,Involve Word:شامل,Irrelevant Word:بي لاڳاپو,Jealous Word:حسد,Joint Word:گڏيل,Judicial Word:عدالتي,Just Word:منصف,Keen Word:شوقين,Kind Syn:مهربان,Known Syn:ڄاتل,Lawful Word:قانوني,Lead Word:اڳواڻي,Legal Syn:قانوني,Legitimate Word:جائز,Liberal Word:آزاد خيال,Likely Syn:ممڪن,Limited Word:محدود,Literary Word:ادبي,Lively Word:زنده دل,Local Syn:مقامي,Logical Syn:منطقي,Lonely Word:اڪيلو,Loyal Syn:وفادار,Magnificent Word:شاندار,Major Syn:وڏو,Manage Word:انتظام,Manual Syn:هٿ سان,Marginal Word:حاشيي,Mature Word:پڪو,Maximum Word:وڌ ۾ وڌ,Meagre Word:ٿورو,Medical Syn:طبي,Mention Word:ذڪر,Mental Syn:ذهني,Merciless Word:بي رحم,Mere Word:رڳو,Mighty Word:طاقتور,Mild Word:نرم,Military Syn:فوجي,Minimum Syn:گهٽ ۾ گهٽ,Minor Syn:ننڍو,Miserable Word:ڏکيو,Moderate Word:وچولو,Modest Word:عاجز,Moral Word:اخلاقي,Mortal Word:فاني,Multiple Syn:ڪيترائي,Mutual Syn:باہمي,Narrow Syn:سوڙهو,National Syn:قومي,Natural Syn:قدرتي,Necessary Syn:ضروري,Negative Syn:منفي,Negligent Word:غافل,Noble Syn:شريف,Normal Syn:معمول,Notable Word:قابل ذڪر,Notorious Word:بدنام,Obedient Word:فرمانبردار,Objective Word:غير جانبدار,Obligatory Word:لازمي,Obtain Word:حاصل,Obscure Word:غير واضح,Obsolete Word:پراڻو,Obvious Syn:واضح,Occasional Word:ڪڏهن ڪڏهن,Occur Word:واقع,Official Syn:سرڪاري,Offer Word:پيش,Operate Word:هلائڻ,Oppose Word:مخالفت,Opposite Syn:ابتو,Ordinary Syn:عام,Organic Syn:نامياتي,Organise Word:منظم,Original Syn:اصل,Outstanding Word:نمايان,Overall Word:مجموعي,Patient Syn:صبر,Patriotic Word:حب وطن,Peaceful Syn:امن,Peculiar Word:عجيب,Perform Word:ڪارڪردگي,Permanent Word:مستقل,Permit Word:اجازت,Persistent Word:لاڳيتو,Personal Word:ذاتي,Persuade Word:قائل,Pertinent Word:لاڳاپيل,Physical Syn:طبعي,Plentiful Word:گهڻو,Polite Word:ادب,Political Word:سياسي,Popular Syn:مقبول,Positive Word:مثبت,Possible Syn:ممڪن,Powerful Word:طاقتور,Practical Word:عملي,Precious Word:قيمتي,Precise Word:بلڪل درست,Predominant Word:غالب,Preferable Word:بهتر,Present Syn:حاضر,Prevent Word:روڪڻ,Previous Word:اڳوڻو,Primary Word:بنيادي,Principal Word:مکيه,Prior Word:اڳوڻو,Private Syn:خانگي,Probable Word:ممڪن,Productive Word:پيداواري,Professional Word:پيشه ورانه,Profitable Word:نفعي,Profound Word:گهرو,Prominent Word:نمايان,Promote Word:واڌارو,Proper Word:صحيح,Prosperous Word:خوشحال,Proud Word:فخر,Prove Word:ثابت,Prudent Word:ڏاهو,Public Syn:عوامي,Publish Word:شايع,Punctual Word:وقت پابند,Pure Syn:خالص,Qualified Word:قابل,Quick Syn:تيز,Quiet Syn:خاموش,Radical Word:بنيادي تبديلي,Rapid Word:تيز,Rare Word:ناياب,Rational Word:منطقي,Ready Syn:تيار,Real Syn:حقيقي,Reasonable Word:مناسب,Receive Word:وصول,Recent Word:تازو,Reckless Word:بي پرواهه,Recognize Word:سڃاڻڻ,Recommend Word:سفارش,Reduce Word:گهٽ,Regular Syn:باقاعده,Relevant Word:لاڳاپيل,Reliable Word:ڀروسي,Reluctant Word:نه چاهيندڙ,Remarkable Word:قابل ذڪر,Remote Word:پري,Repeated Word:بار بار,Representative Word:نمائندو,Responsible Word:ذميوار,Restricted Word:محدود,Rich Syn:امير,Rigid Word:سخت,Rigorous Word:سخت محنت,Risky Word:خطري,Royal Word:شاهي,Rude Word:بدتميز,Rural Syn:ٻهراڙي,Sacred Word:مقدس,Safe Word:محفوظ,Satisfactory Word:اطمينان,Scarce Word:گهٽ ملندڙ,Scientific Word:سائنسي,Secret Word:ڳجهو,Secure Word:محفوظ,Sensitive Word:حساس,Serious Word:سنجيده,Severe Word:سخت,Shallow Syn:ٿورو گهرو,Significant Word:وڏي اهميت,Silent Word:خاموش,Similar Word:هڪجهڙو,Simple Word:سادو,Sincere Word:مخلص,Skilful Word:ماهر,Smooth Syn:نرم,Social Word:سماجي,Sole Word:اڪيلو,Solid Syn:ٺوس,Sophisticated Word:ترقي يافته,Sound Word:صحيح,Special Word:خاص,Specific Word:مخصوص,Stable Word:مستحڪم,Steady Word:ثابت قدم,Strict Word:سخت,Strong Syn:مضبوط,Stubborn Word:ضدي,Subsequent Word:پوءِ,Substantial Word:ڪافي,Subtle Word:باريڪ,Successful Word:ڪامياب,Sudden Word:اوچتو,Suitable Word:مناسب,Superior Word:بهتر,Supreme Word:اعليٰ,Suspicious Word:شڪي,Sustainable Syn:پائيدار,Sympathetic Word:همدرد,Talented Word:قابل,Technical Word:ٽيڪنيڪي,Temporary Word:عارضي,Tender Word:نرم,Tense Word:ڇڪتاڻ,Thorough Word:مڪمل,Thoughtful Word:سوچيندڙ,Tidy Word:صاف سٿرو,Tolerant Word:برداشت,Traditional Word:روايتي,Tragic Word:الميي,Transparent Word:شفاف,Tremendous Word:تمام وڏو,True Syn:سچو,Trustworthy Word:ڀروسي,Typical Word:عام,Ultimate Word:آخري,Unanimous Word:متفق,Uncertain Word:غير يقيني,Unfair Word:غير منصفاڻو,Unique Word:منفرد,Universal Word:عالمگير,Unknown Word:اڻ ڄاتل,Unlikely Word:گهٽ ممڪن,Unnecessary Word:غير ضروري,Unpleasant Word:اڻ وڻندڙ,Unstable Word:غير مستحڪم,Unusual Word:غير معمولي,Urban Syn:شهري,Urgent Word:فوري,Useful Word:ڪارائتو,Usual Word:معمول,Utmost Word:انتها,Vague Word:مبهم,Valid Word:درست,Valuable Word:قيمتي,Variable Syn:متغير,Various Word:مختلف,Vast Word:وڏو,Verbal Word:زباني,Victorious Word:ڪامياب,Vigorous Word:طاقتور,Violent Word:تشدد,Virtual Syn:مجازي,Visible Word:نظر ايندڙ,Vital Word:انتها اهم,Vivid Word:روشن,Voluntary Word:رضاڪاراڻو,Vulnerable Word:ڪمزور,Warm Word:گرم,Weak Word:ڪمزور,Wealthy Syn:دولتمند,Welcome Word:ڀليڪار,Widespread Word:ڦهليل,Willing Word:رضامند,Wise Word:ڏاهو,Witty Word:حاضر جواب,Wonderful Word:شاندار,Worthy Word:حقدار,Zealous Word:جوش"],
  [4, "Antonyms", "Antonyms Job Test", "Abnormal Word:غير معمولي,Abrupt Word:اوچتو,Absent Ant Job:غير حاضر,Abstract Ant Job:تجريدي,Absurd Ant:بي معنيٰ,Abundant Ant:گهڻو,Accessible Ant:پهچ وارو,Accidental Ant:اتفاقي,Accurate Ant Job:درست,Acute Ant:تيز,Adequate Ant:ڪافي,Adjacent Ant:ڀرسان,Adverse Ant:ناڪاري,Aesthetic Ant:جمالياتي,Aggressive Ant:جارحاڻو,Agile Ant:ڦڙتيلو,Alert Ant:خبردار,Alleged Ant:الزام هيٺ,Allied Word:اتحادي,Alternative Ant:متبادل,Ambiguous Ant Job:مبهم,Ambitious Ant:عزم وارو,Ample Ant:گهڻو,Analytical Ant:تجزيي,Ancient Ant Job:قديم,Annual Ant:سالانو,Anonymous Ant:گمنام,Apparent Ant Job:ظاهر,Appropriate Ant:مناسب,Arbitrary Ant:من ماني,Arduous Ant:مشڪل,Artificial Ant:هٿرادو,Ashamed Word:شرمندو,Assertive Ant:پڪي ڳالهه,Attentive Ant:ڌيان,Authentic Ant Job:مستند,Automatic Ant:خودڪار,Available Ant:دستياب,Aware Ant Job:واقف,Awful Ant:ڀيانڪ,Balanced Word:متوازن,Bare Word:اڳهاڙو,Barren Ant:بنحر,Basic Ant:بنيادي,Beneficial Ant Job:فائديمند,Benign Ant:نرم,Biased Ant:طرفدار,Bitter Ant:ڪڙو,Bizarre Ant:عجيب,Bold Ant Job:بهادر,Bound Word:پابند,Brief Ant Job:مختصر,Brilliant Ant:شاندار,Broad Ant:ويڪرو,Brutal Ant:ظالماڻو,Capable Ant Job:قابل,Candid Ant:صاف گو,Capricious Word:مزاجي,Casual Ant:غير رسمي,Cautious Ant:محتاط,Central Ant:مرڪزي,Certain Ant Job:يقيني,Challenging Ant:چئلينج,Chronic Ant:دائمي,Civil Ant Job:شهري,Clumsy Ant:اناڙي,Coherent Ant:مربوط,Collective Ant:اجتماعي,Commercial Ant:تجارتي,Common Ant Job:عام,Comparative Ant:ڀيٽ,Competent Ant:قابل,Complex Ant Job:پيچيده,Comprehensive Ant:جامع,Compulsory Ant Job:لازمي,Concrete Ant:ٺوس,Confidential Ant:ڳجهو,Confident Ant Job:پراعتماد,Conscious Ant:هوشيار,Conservative Ant:قدامت پسند,Consistent Ant:هڪجهڙو,Conspicuous Ant:نمايان,Constant Ant Job:لاڳيتو,Constitutional Ant:آئيني,Contemporary Ant:هم عصر,Content Ant:مطمئن,Controversial Ant:تڪراري,Convenient Ant:سهولت,Conventional Ant:روايتي,Cooperative Ant:سهڪاري,Cordial Ant:دل سان,Corrupt Ant:بدعنوان,Costly Ant:مهانگو,Courageous Ant:بهادر,Creative Ant:تخليقي,Critical Ant:تنقيدي,Crucial Ant Job:انتها اهم,Cruel Ant Job:ظالم,Cultural Ant:ثقافتي,Cunning Ant:مڪار,Curious Ant:شوقين,Current Ant:موجوده,Customary Ant:رواجي,Decent Ant:شائسته,Decisive Ant:فيصلاڪن,Defensive Ant:دفاعي,Definite Ant:پڪو,Deliberate Ant:ڄاڻي واڻي,Delicate Ant Job:نازڪ,Democratic Ant:جمهوري,Dense Ant:گهاٽو,Dependent Ant:ڀاڙيندڙ,Desirable Ant:گهربل,Desperate Ant:مايوس,Detailed Ant:تفصيلي,Determined Ant:پڪي ارادي,Devoted Ant:وقف,Direct Ant:سڌو,Distinct Ant:الڳ,Distinguished Ant:ممتاز,Diverse Ant:متنوع,Dominant Ant:غالب,Dormant Ant:سُتل,Dramatic Ant:ڊرامائي,Dreadful Ant:ڀيانڪ,Due Ant:واجب,Eager Ant:شوقين,Economic Ant:معاشي,Effective Ant:اثرائتو,Efficient Ant:ڪارائتو,Elaborate Ant:تفصيلي,Elastic Ant:لچڪدار,Eligible Ant:اهل,Eloquent Ant:فصيح,Eminent Ant:مشهور,Emotional Ant:جذباتي,Empirical Ant:تجربي,Empty Ant:خالي,Enormous Ant:تمام وڏو,Entire Ant:سڄو,Environmental Ant:ماحولياتي,Equal Ant:برابر,Equivalent Ant:برابر,Essential Ant:لازمي,Ethical Ant:اخلاقي,Evident Ant:واضح,Exact Ant:بلڪل درست,Exceptional Ant:غير معمولي,Excessive Ant:حد کان وڌيڪ,Exclusive Ant:خاص,Executive Ant:انتظامي,Exhaustive Ant:مڪمل,Explicit Ant:واضح,External Ant:ٻاهريون,Extraordinary Ant:غير معمولي,Faint Ant:هلڪو,Fair Ant:منصفاڻو,Familiar Ant:واقف,Famous Ant:مشهور,Fatal Ant:جان ليوا,Favourable Ant:موافق,Feasible Ant:ممڪن,Federal Ant:وفاقي,Fertile Ant:زرخيز,Fierce Ant:تيز,Financial Ant:مالي,Firm Ant:مضبوط,Flexible Ant:لچڪدار,Fluent Ant:رواني,Formal Ant:رسمي,Former Ant:اڳوڻو,Fragile Ant:نازڪ,Frank Ant:صاف گو,Frequent Ant:اڪثر,Fresh Ant:تازو,Fundamental Ant:بنيادي,Generous Ant:سخي,Genuine Ant:اصلي,Global Ant:عالمي,Gloomy Ant:اداس,Graceful Ant:سهڻو,Grateful Ant:شڪرگذار,Grave Ant:سنجيده,Greedy Ant:لالچي,Harmless Ant:بي ضرر,Harsh Ant:سخت,Hasty Ant:جلدباز,Hazardous Ant:خطرناڪ,Healthy Ant:صحتمند,Helpful Ant:مددگار,Hesitant Ant:هٻڪندڙ,Honest Ant:ايماندار,Honourable Ant:عزت وارو,Hostile Ant:دشمني,Humble Ant:عاجز,Humorous Ant:مزاحيه,Ideal Ant:مثالي,Idle Ant:بيڪار,Ignorant Ant:اڻ ڄاڻ,Illegal Ant:غير قانوني,Illiterate Ant:اڻ پڙهيل,Illustrious Ant:مشهور,Immediate Ant:فوري,Immense Ant:تمام وڏو,Impartial Ant:غير جانبدار,Impatient Ant:بي صبر,Impressive Ant:اثر,Inadequate Ant:ناڪافي,Inclined Ant:لاڙو,Independent Ant:خودمختيار,Indifferent Ant:بي پرواهه,Individual Ant:انفرادي,Industrial Ant:صنعتي,Inevitable Ant:اڻٽر,Inferior Ant:گهٽ درجو,Infinite Ant:لامحدود,Influential Ant:اثر,Initial Ant:شروعاتي,Innocent Ant:بي گناهه,Innovative Ant:نواڻ,Intense Ant:شدت,Internal Ant:اندروني,International Ant:بين الاقوامي,Intolerant Ant:برداشت نه,Intricate Ant:پيچيده,Invincible Ant:ناقابل شڪست,Irrelevant Ant:بي لاڳاپو,Jealous Ant:حسد,Joint Ant:گڏيل,Judicial Ant:عدالتي,Just Ant:منصف,Keen Ant:شوقين,Kind Ant:مهربان,Known Ant:ڄاتل,Lawful Ant:قانوني,Legal Ant:قانوني,Legitimate Ant:جائز,Liberal Ant:آزاد خيال,Likely Ant:ممڪن,Limited Ant:محدود,Literary Ant:ادبي,Lively Ant:زنده دل,Local Ant:مقامي,Logical Ant:منطقي,Lonely Ant:اڪيلو,Loyal Ant:وفادار,Magnificent Ant:شاندار,Major Ant:وڏو,Manual Ant:هٿ سان,Marginal Ant:حاشيي,Mature Ant:پڪو,Maximum Ant:وڌ ۾ وڌ,Meagre Ant:ٿورو,Medical Ant:طبي,Mental Ant:ذهني,Merciless Ant:بي رحم,Mere Ant:رڳو,Mighty Ant:طاقتور,Mild Ant:نرم,Military Ant:فوجي,Minimum Ant:گهٽ ۾ گهٽ,Minor Ant:ننڍو,Miserable Ant:ڏکيو,Moderate Ant:وچولو,Modest Ant:عاجز,Moral Ant:اخلاقي,Mortal Ant:فاني,Multiple Ant:ڪيترائي,Mutual Ant:باہمي,Narrow Ant:سوڙهو,National Ant:قومي,Natural Ant:قدرتي,Necessary Ant:ضروري,Negative Ant:منفي,Negligent Ant:غافل,Noble Ant:شريف,Normal Ant:معمول,Notable Ant:قابل ذڪر,Notorious Ant:بدنام,Obedient Ant:فرمانبردار,Objective Ant:غير جانبدار,Obligatory Ant:لازمي,Obscure Ant:غير واضح,Obsolete Ant:پراڻو,Obvious Ant:واضح,Occasional Ant:ڪڏهن ڪڏهن,Official Ant:سرڪاري,Opposite Ant:ابتو,Ordinary Ant:عام,Organic Ant:نامياتي,Original Ant:اصل,Outstanding Ant:نمايان,Overall Ant:مجموعي,Patient Ant:صبر,Patriotic Ant:حب وطن,Peaceful Ant:امن,Peculiar Ant:عجيب,Permanent Ant:مستقل,Persistent Ant:لاڳيتو,Personal Ant:ذاتي,Pertinent Ant:لاڳاپيل,Physical Ant:طبعي,Plentiful Ant:گهڻو,Polite Ant:ادب,Political Ant:سياسي,Popular Ant:مقبول,Positive Ant:مثبت,Possible Ant:ممڪن,Powerful Ant:طاقتور,Practical Ant:عملي,Precious Ant:قيمتي,Precise Ant:بلڪل درست,Predominant Ant:غالب,Preferable Ant:بهتر,Present Ant:حاضر,Previous Ant:اڳوڻو,Primary Ant:بنيادي,Principal Ant:مکيه,Prior Ant:اڳوڻو,Private Ant:خانگي,Probable Ant:ممڪن,Productive Ant:پيداواري,Professional Ant:پيشه ورانه,Profitable Ant:نفعي,Profound Ant:گهرو,Prominent Ant:نمايان,Proper Ant:صحيح,Prosperous Ant:خوشحال,Proud Ant:فخر,Prudent Ant:ڏاهو,Public Ant:عوامي,Punctual Ant:وقت پابند,Pure Ant:خالص,Qualified Ant:قابل,Quick Ant:تيز,Quiet Ant:خاموش,Radical Ant:بنيادي تبديلي,Rapid Ant:تيز,Rare Ant:ناياب,Rational Ant:منطقي,Ready Ant:تيار,Real Ant:حقيقي,Reasonable Ant:مناسب,Recent Ant:تازو,Reckless Ant:بي پرواهه,Regular Ant:باقاعده,Relevant Ant:لاڳاپيل,Reliable Ant:ڀروسي,Reluctant Ant:نه چاهيندڙ,Remarkable Ant:قابل ذڪر,Remote Ant:پري,Repeated Ant:بار بار,Representative Ant:نمائندو,Responsible Ant:ذميوار,Restricted Ant:محدود,Rich Ant:امير,Rigid Ant:سخت,Rigorous Ant:سخت محنت,Risky Ant:خطري,Royal Ant:شاهي,Rude Ant:بدتميز,Rural Ant:ٻهراڙي,Sacred Ant:مقدس,Safe Ant:محفوظ,Satisfactory Ant:اطمينان,Scarce Ant:گهٽ ملندڙ,Scientific Ant:سائنسي,Secret Ant:ڳجهو,Secure Ant:محفوظ,Sensitive Ant:حساس,Serious Ant:سنجيده,Severe Ant:سخت,Shallow Ant:ٿورو گهرو,Significant Ant:وڏي اهميت,Silent Ant:خاموش,Similar Ant:هڪجهڙو,Simple Ant:سادو,Sincere Ant:مخلص,Skilful Ant:ماهر,Smooth Ant:نرم,Social Ant:سماجي,Sole Ant:اڪيلو,Solid Ant:ٺوس,Sophisticated Ant:ترقي يافته,Sound Ant:صحيح,Special Ant:خاص,Specific Ant:مخصوص,Stable Ant:مستحڪم,Steady Ant:ثابت قدم,Strict Ant:سخت,Strong Ant:مضبوط,Stubborn Ant:ضدي,Subsequent Ant:پوءِ,Substantial Ant:ڪافي,Subtle Ant:باريڪ,Successful Ant:ڪامياب,Sudden Ant:اوچتو,Suitable Ant:مناسب,Superior Ant:بهتر,Supreme Ant:اعليٰ,Suspicious Ant:شڪي,Sustainable Ant:پائيدار,Sympathetic Ant:همدرد,Talented Ant:قابل,Technical Ant:ٽيڪنيڪي,Temporary Ant:عارضي,Tender Ant:نرم,Tense Ant:ڇڪتاڻ,Thorough Ant:مڪمل,Thoughtful Ant:سوچيندڙ,Tidy Ant:صاف سٿرو,Tolerant Ant:برداشت,Traditional Ant:روايتي,Tragic Ant:الميي,Transparent Ant:شفاف,Tremendous Ant:تمام وڏو,True Ant:سچو,Trustworthy Ant:ڀروسي,Typical Ant:عام,Ultimate Ant:آخري,Unanimous Ant:متفق,Uncertain Ant:غير يقيني,Unfair Ant:غير منصفاڻو,Unique Ant:منفرد,Universal Ant:عالمگير,Unknown Ant:اڻ ڄاتل,Unlikely Ant:گهٽ ممڪن,Unnecessary Ant:غير ضروري,Unpleasant Ant:اڻ وڻندڙ,Unstable Ant:غير مستحڪم,Unusual Ant:غير معمولي,Urban Ant:شهري,Urgent Ant:فوري,Useful Ant:ڪارائتو,Usual Ant:معمول,Utmost Ant:انتها,Vague Ant:مبهم,Valid Ant:درست,Valuable Ant:قيمتي,Variable Ant:متغير,Various Ant:مختلف,Vast Ant:وڏو,Verbal Ant:زباني,Victorious Ant:ڪامياب,Vigorous Ant:طاقتور,Violent Ant:تشدد,Virtual Ant:مجازي,Visible Ant:نظر ايندڙ,Vital Ant:انتها اهم,Vivid Ant:روشن,Voluntary Ant:رضاڪاراڻو,Vulnerable Ant:ڪمزور,Warm Ant:گرم,Weak Ant:ڪمزور,Wealthy Ant:دولتمند,Welcome Ant:ڀليڪار,Widespread Ant:ڦهليل,Willing Ant:رضامند,Wise Ant:ڏاهو,Witty Ant:حاضر جواب,Wonderful Ant:شاندار,Worthy Ant:حقدار,Zealous Ant:جوش"],
  [4, "Adverbs", "Advanced Adverbs", "Abruptly Adv:اوچتو,Absolutely Adv:بلڪل,Accurately Adv:درستيءَ سان,Actually Adv:حقيقت ۾,Admittedly:مڃيل طور,Allegedly:الزام موجب,Alternatively:متبادل طور,Apparently Adv:ظاهر طور,Appropriately Adv:مناسب طور,Approximately Adv:تقريبن,Briefly Adv:مختصر طور,Certainly Job:يقينن,Clearly Adv:واضح طور,Commonly Adv:عام طور,Completely Adv:مڪمل طور,Consequently Adv:نتيجي ۾,Considerably Adv:ڪافي,Constantly Adv:لاڳيتو,Currently Adv:هاڻي,Definitely Adv:پڪ سان,Deliberately Adv:ڄاڻي واڻي,Directly Adv:سڌو,Effectively Adv:اثرائتي نموني,Essentially Adv:بنيادي طور,Eventually Adv:آخرڪار,Evidently Adv:واضح طور,Exactly Job:بلڪل,Extremely Adv:حد کان وڌيڪ,Finally Job:آخرڪار,Formally Adv:رسمي طور,Fortunately Adv:خوشقسمتيءَ سان,Generally Job:عام طور تي,Gradually Adv:آهستي آهستي,Hardly:مشڪل سان,Hence:تنهن ڪري,However:بهرحال,Immediately Job:فورن,Indeed:واقعي,Initially Adv:شروع ۾,Instead:ان جي بدران,Largely Adv:گهڻي حد تائين,Likely Adv:ممڪن طور,Mainly Job:خاص ڪري,Meanwhile:ان دوران,Merely Adv:رڳو,Moreover:ان کان علاوه,Naturally Adv:قدرتي طور,Nearly Adv:ويجهو,Necessarily Adv:ضروري طور,Nevertheless:تنهن هوندي به,Obviously Adv:واضح طور,Occasionally Adv:ڪڏهن ڪڏهن,Originally Adv:اصل ۾,Otherwise:نه ته,Particularly Adv:خاص طور,Previously Adv:اڳ ۾,Primarily Adv:بنيادي طور,Probably Job:غالبن,Properly Adv:صحيح نموني,Rapidly Adv:تيزيءَ سان,Rarely Adv:گهٽ ئي,Recently Job:تازو,Regularly Adv:باقاعدگيءَ سان,Relatively:نسبتاً,Remarkably:قابل ذڪر طور,Respectively:ترتيب وار,Roughly:تقريبن,Scarcely:مشڪل سان,Seemingly:ظاهر طور,Seriously:سنجيدگيءَ سان,Similarly:ساڳيءَ طرح,Simultaneously:هڪ ئي وقت,Slightly:ٿورو,Specifically:خاص طور,Strongly:مضبوطيءَ سان,Subsequently:پوءِ,Successfully:ڪاميابيءَ سان,Suddenly Adv:اوچتو,Surprisingly:حيرت انگيز طور,Therefore:تنهن ڪري,Thoroughly:مڪمل طور,Thus:اهڙيءَ طرح,Traditionally:روايتي طور,Ultimately:آخرڪار,Undoubtedly:بنا شڪ,Unfortunately:بدقسمتيءَ سان,Usually Adv:عام طور,Virtually:عملي طور, widely:وڏي پيماني تي"],
  [4, "General Special", "One-Word Substitution", "Autobiography Word:پنهنجي زندگيءَ جي ڪهاڻي,Biography Word:سوانح,Calligraphy:خوشخطي,Cartography:نقشا ٺاهڻ جو فن,Democracy Word:جمهوريت,Dictionary:لغت,Encyclopedia:جامع معلوماتي ڪتاب,Epidemic:وبا,Epilogue:آخري حصو,Fatalist:تقدير پرست,Geography:جاگرافي,Geology Word:ارضيات,Homicide:قتل,Illiterate Word Job:اڻ پڙهيل,Immigrant:لڏي آيل,Impossible Word:ناممڪن,Inaudible:نه ٻڌڻ جهڙو,Incredible:ناقابل يقين,Ineligible:نااهل,Infanticide:ٻار جو قتل,Invisible:نه ڏسڻ جهڙو,Irrelevant Word Job:بي لاڳاپو,Kleptomania:چوريءَ جي بيماري,Library Word:ڪتب خانو,Linguist:ٻوليءَ جو ماهر,Manuscript:هٿ لکيل نسخو,Misanthrope:انسان دشمن,Monarchy:بادشاهت,Monopoly Word:اجاره داري,Omnipotent:سڀ طاقت وارو,Omnipresent:هر هنڌ موجود,Omniscient:سڀ ڄاڻندڙ,Optimist:اميد پرست,Orphan:يتيم,Pessimist:نااميد,Philanthropist:انسان دوست,Plagiarism:ادبي چوري,Polyglot:گهڻيون ٻوليون ڄاڻندڙ,Posthumous:مرڻ کان پوءِ,Prologue:مهاڳ,Regicide:بادشاهه جو قتل,Simultaneous Word:هڪ ئي وقت,Suicide:خودڪشي,Theist:خدا کي مڃيندڙ,Transparent Word Job:شفاف,Unanimous Word Job:متفق,Vegetarian:سبزي خور,Volunteer:رضاڪار,Widow:بيوهه,Widower:رنڊو"],
  [4, "General Special", "Idioms & Phrases", "A blessing in disguise:لڪل نعمت,A piece of cake:تمام آسان ڪم,Beat around the bush:اصل ڳالهه کان ٽرڻ,Break the ice:ڳالهه ٻولهه شروع ڪرڻ,Break a leg:نيڪ خواهش,By the book:قاعدي موجب,Cost an arm and a leg:تمام مهانگو,Cry over spilt milk:ٿيل نقصان تي روئڻ,Cut corners:خرچ گهٽائڻ لاءِ معيار گهٽائڻ,Devils advocate:مخالف دليل ڏيندڙ,Down to earth:سادو ۽ عملي,Feeling blue:اداس هجڻ,Get out of hand:ضابطي کان ٻاهر ٿيڻ,Hit the books:پڙهڻ شروع ڪرڻ,Hit the nail on the head:بلڪل صحيح ڳالهه ڪرڻ,In hot water:مشڪل ۾,In the same boat:ساڳي حالت ۾,It takes two to tango:ٻنهي جي ذميواري,Kill two birds with one stone:هڪ تير سان ٻه شڪار,Let the cat out of the bag:ڳجهه ظاهر ڪرڻ,Make a long story short:مختصر ڳالهه,Method to madness:عجيب عمل پٺيان سبب,Miss the boat:موقعو وڃائڻ,No pain no gain:محنت کان سواءِ ڪاميابي نه,On cloud nine:تمام خوش,On thin ice:خطري ۾,Once in a blue moon:تمام گهٽ,Out of the blue:اوچتو,Pull someones leg:مذاق ڪرڻ,Read between the lines:لڪل معنيٰ سمجهڻ,Rule of thumb:عام اصول,See eye to eye:متفق ٿيڻ,Spill the beans:ڳجهه ٻڌائڻ,Steal someones thunder:ٻئي جي توجهه کڻڻ,Takes two to tango:ٻنهي جو هٿ,The ball is in your court:هاڻي تنهنجي واري,The best of both worlds:ٻنهي جا فائدا,Through thick and thin:هر حال ۾,Time flies:وقت جلد گذري ٿو,Under the weather:بيمار محسوس ڪرڻ,Up in the air:غير يقيني,When pigs fly:ڪڏهن به نه,Your guess is as good as mine:مون کي به خبر ناهي"],
  [4, "General Special", "Job Test Terms ASI ASF PST JST SST", "Advertisement:اشتهار,Applicant:درخواست ڏيندڙ,Appointment:مقرري,Assistant:مددگار,Attendance:حاضري,Authority Job:اختيار,Badge:نشان,Candidate Job:اميدوار,Certificate:سرٽيفڪيٽ,Commission:ڪميشن,Constable:سپاهي,Curriculum:نصاب,Department Job:کاتو,Deputy:نائب,Designation:عهدو,District Job:ضلعو,Duty Job:فرض,Eligibility:اهليت,Employee:ملازم,Employer:ملازم رکندڙ,Examination Job:امتحان,Experience Job:تجربو,Headquarters:مکيه دفتر,Inspector:انسپيڪٽر,Interview:انٽرويو,Investigation:جاچ,Joining:شامل ٿيڻ,Merit:قابليت,Officer:آفيسر,Patrol:گشت,Physical Test:جسماني ٽيسٽ,Police:پوليس,Posting:مقرري واري جاءِ,Promotion:ترقي,Qualification:تعليمي قابليت,Recruitment:ڀرتي,Resignation:استعيفا,Retirement:رٽائرمينٽ,Salary:پگهار,Security:حفاظت,Selection:چونڊ,Seniority:سينيئرٽي,Service:خدمت,Shortlist:مختصر فهرست,Syllabus:نصاب,Teacher:استاد,Training:تربيت,Transfer:بدلي,Uniform:وردي,Vacancy:خالي جاءِ,Verification:تصديق,Written Test:لکت ٽيسٽ"],
  [4, "Science", "Advanced Science", "Acid Job:تيزاب,Alkali:اساس,Antibiotic:اينٽي بايوٽڪ,Atmosphere Job:فضا,Bacteria Job:بيڪٽيريا,Biodiversity Job:حياتياتي تنوع,Catalyst:ڪيٽالسٽ,Chromosome:ڪروموسوم,Climate Job:موسمي حالت,Conservation Job:تحفظ,DNA:ڊي اين اي,Ecology:ماحوليات,Ecosystem Job:ماحولياتي نظام,Electrode:اليڪٽروڊ,Embryo:جنين,Enzyme:اينزائم,Evolution:ارتقا,Fossil Job:پٿرايل باقيات,Genetics Job:جينيات,Geology Job:ارضيات,Gravity Job:ڪشش,Hormone Job:هارمون,Hypothesis Job:مفروضو,Immunity Job:مدافعت,Isotope:آئسوٽوپ,Magnetic Job:مقناطيسي,Metabolism Job:ميٽابولزم,Microbe:جرثومو,Molecule Job:ماليڪيول,Mutation:تبديلي,Neuron:نيوران,Nuclear Job:نيوڪليئر,Organism Job:جاندار,Oxidation Job:آڪسيڊيشن,Parasite:پيراسائيٽ,Photosynthesis Job:ضيائي ترڪيب,Protein:پروٽين,Radiation Job:تابڪاري,Renewable Job:ٻيهر ٿيندڙ,Species Job:قسم,Sustainable Job:پائيدار,Vaccine Job:ٽڪو,Virus Job:وائرس,Vitamin:وٽامن"],
  [4, "Computer", "Advanced Computer", "Algorithm Job:الگورٿم,Artificial Intelligence:مصنوعي ذہانت,Backup Job:بيڪ اپ,Bandwidth Job:بينڊوڊٿ,Binary Job:بائنري,Blockchain:بلاڪ چين,Browser Job:برائوزر,Byte Job:بائيٽ,Cloud Computing:ڪلائوڊ ڪمپيوٽنگ,Coding:ڪوڊنگ,Compiler Job:ڪمپائلر,Cyber Security:سائبر حفاظت,Database Job:ڊيٽابيس,Debug Job:غلطي سڌارڻ,Digital Job:ڊجيٽل,Domain Job:ڊومين,Encryption Job:ڳجهو ڪوڊ,Firewall Job:فائر وال,Format Job:فارميٽ,Graphics Job:گرافڪس,Hacker Job:هيڪر,Hardware Job:هارڊ ويئر,Interface Job:انٽرفيس,Internet Job:انٽرنيٽ,Keyboard Job:ڪي بورڊ,Login Job:لاگ ان,Machine Learning:مشين لرننگ,Malware Job:نقصانڪار سافٽ ويئر,Memory Job:ياداشت,Modem Job:موڊيم,Multimedia Job:ملٽي ميڊيا,Network Job:نيٽ ورڪ,Operating System Job:آپريٽنگ سسٽم,Password Job:ڳجهو لفظ,Pixel Job:پڪسل,Platform Job:پليٽ فارم,Processor Job:پروسيسر,Programming Job:پروگرامنگ,Router Job:راؤٽر,Server Job:سرور,Software Job:سافٽ ويئر,Spreadsheet Job:اسپريڊ شيٽ,Storage Job:ذخيرو,Update Job:تازو ڪرڻ,Virtual Job:مجازي,Website Job:ويب سائيٽ"],
  [4, "General Special", "Philosophy & Research", "Accountability Job:جوابدهي,Analysis Job:تجزيو,Assumption:فرض,Bibliography:ڪتابن جي فهرست,Citation:حوالو ڏيڻ,Concept Job:تصور,Consciousness:شعور,Correlation:لاڳاپو,Criterion:معيار,Dignity:عزت,Dissertation:مقالو,Doubt:شڪ,Ethics:اخلاقيات,Existence:وجود,Governance Job:حڪمراني,Humanity:انسانيت,Hypothesis Research:مفروضو,Identity:سڃاڻپ,Interview Research:انٽرويو,Journal:رسالو,Logic:منطق,Methodology:طريقئه تحقيق,Morality:اخلاق,Observation Research:مشاهدو,Perception:ادراڪ,Philosophy:فلسفو,Plagiarism Research:ادبي چوري,Publication:اشاعت,Qualitative:معياري,Quantitative:مقداري,Questionnaire:سوالنامو,Reliability:ڀروسو,Research Job:تحقيق,Sample:نمونو,Survey:سروي,Synthesis:ترڪيب,Thesis:ٿيسز,Validity:درستگي,Variable Research:متغير,Virtue:نيڪي,Vice:برائي,Wisdom:ڏاهپ"],
];

const CATEGORIES = ["Synonyms", "Antonyms", "Verbs", "Adjectives", "Adverbs", "Science", "Computer", "General Special"];
const LEVELS = [
  { n: 1, label: "Level 1", sub: "Class 6–8", color: "#0a7a4b" },
  { n: 2, label: "Level 2", sub: "Class 9–10", color: "#0891b2" },
  { n: 3, label: "Level 3", sub: "Class 11–12", color: "#7c3aed" },
  { n: 4, label: "Level 4", sub: "Job Test / Advanced", color: "#db2777" },
];
const levelOf = (n: number) => LEVELS[n - 1];

// levels opened for this student; the owner sees all
// read on every call: the student signs in after this file has loaded
const opened = (): string[] | null => {
  const s = JSON.parse(sessionStorage.getItem("jw-session") || "null");
  return s?.kind === "admin" ? null : JSON.parse(sessionStorage.getItem("jw-levels") || "[]");
};
const closed = (n: number) => { const o = opened(); return !!o && !o.includes("L" + n); };
const shut = (v: string) => { const o = opened(); return !!o && (["thousand", "verbs", "booklet", "sindhi"].includes(v) ? !o.includes(v)
  : ["words", "test", "daily"].includes(v) && !o.some((k) => /^L\d$/.test(k))); };
type Entry = { en: string; sd: string; level: number; cat: string; topic: string; idx: number; set: number; day: number };

const ENTRIES: Entry[] = (() => {
  const seen = new Set<string>();
  const out: Omit<Entry, "idx" | "set" | "day">[] = [];
  const add = (en: string, sd: string, level: number, cat: string, topic: string) => {
    en = en.trim(); sd = sd.trim();
    // drop category-marker duplicates (e.g. "Abandon Job") — real headwords only, no repeats
    if (/\s(Word|Job|Syn|Ant|Adj|Adv|Science|Economics|Research)(\s(Job|Word))?$/.test(en)) return;
    const key = en.toLowerCase();
    if (!en || !sd || seen.has(key)) return;
    seen.add(key);
    out.push({ en, sd, level, cat, topic });
  };
  for (const [level, cat, topic, raw] of GROUPS) {
    for (const part of raw.split(",")) {
      const i = part.indexOf(":");
      if (i < 0) continue;
      add(part.slice(0, i), part.slice(i + 1), level, cat, topic);
    }
  }
  // Adjective word families: -ly adverb + -ness noun (real derived headwords)
  const noLy = new Set(["good", "fast", "hard", "late", "near", "far", "early", "daily", "alive", "awake", "alone", "afraid", "ashamed", "bound", "content", "due", "mere", "sole", "very"]);
  const adjs = out.filter((e) => e.cat === "Adjectives" && /^[A-Za-z]+$/.test(e.en));
  for (const a of adjs) {
    const w = a.en.toLowerCase();
    if (!noLy.has(w)) {
      let adv: string;
      if (/[^aeiou]y$/.test(w)) adv = w.slice(0, -1) + "ily";
      else if (w.endsWith("le") && w.length > 3) adv = w.slice(0, -2) + "ly";
      else if (w.endsWith("ic")) adv = w + "ally";
      else if (w === "true") adv = "truly";
      else if (w === "whole") adv = "wholly";
      else adv = w + "ly";
      add(adv.charAt(0).toUpperCase() + adv.slice(1), `${a.sd} طور تي`, a.level, "Adverbs", "Word Family");
    }
    if (w.length > 2 && !w.endsWith("ss")) {
      const noun = /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "iness" : w + "ness";
      add(noun.charAt(0).toUpperCase() + noun.slice(1), `${a.sd}پڻو`, a.level, "General Special", "Word Family");
    }
  }
  // un- adjectives from curated bases present in the dataset
  const byWord = new Map(out.map((e) => [e.en.toLowerCase(), e]));
  const UN = "fair kind happy able certain clear common comfortable conscious expected fortunate healthy important known lucky natural necessary pleasant popular possible ready real safe satisfied successful sure tidy true usual welcome willing wise worried acceptable available aware believable changed complete correct decided defined desired equal even familiar favourable finished fixed grateful helpful limited likely moved noticed prepared protected qualified reasonable reliable responsible seen settled skilled solved stable suitable touched trained trusted used valuable visible wanted".split(" ");
  for (const base of UN) {
    const b = byWord.get(base);
    if (b) add("Un" + base, `غير ${b.sd}`, Math.max(b.level, 2), "Antonyms", "Un- Words");
  }
  // re- verbs from curated bases present in the dataset
  const RE = "build check consider construct create define design do enter examine fill form join make open organise pay play print read start think try use visit write arrange connect count cover draw edit load name order paint place record send set sell shape share sign solve store support test train turn view work".split(" ");
  for (const base of RE) {
    const b = byWord.get(base);
    if (b) add("Re" + base, `ٻيهر ${b.sd}`, Math.max(b.level, 2), "Verbs", "Re- Words");
  }
  out.sort((a, b) => a.level - b.level || CATEGORIES.indexOf(a.cat) - CATEGORIES.indexOf(b.cat) || a.en.localeCompare(b.en));
  return out.map((e, idx) => ({ ...e, idx, set: Math.floor(idx / 500) + 1, day: Math.floor(idx / 50) + 1 }));
})();

const TOTAL = ENTRIES.length;
const BOOKLET_TOPICS = BOOKLET.length;
const BOOKLET_WORDS = BOOKLET.reduce((s, t) => s + t.items.length, 0);
const SET_COUNT = Math.ceil(TOTAL / 500);
const DAY_COUNT = Math.ceil(TOTAL / 50);
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type View = "home" | "words" | "thousand" | "verbs" | "test" | "daily" | "booklet" | "sindhi" | "chat" | "admin" | "profile";
type Question = { entry: Entry; options: string[] };
type Answer = { entry: Entry; picked: string; correct: boolean };

export default function App() {
  const [view, setView] = useState<View>("home");
  const [level, setLevel] = useState(0); // 0 = all
  const [cat, setCat] = useState("All");
  const [setNo, setSetNo] = useState(0); // 0 = all
  const [day, setDay] = useState(0); // 0 = all
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [favOnly, setFavOnly] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState("");
  const [favMsg, setFavMsg] = useState<string | null>(null);

  // favourites saved in the app (shared records)
  const [favs, setFavs] = useState<Map<string, string>>(new Map()); // word -> record id
  const [favBusy, setFavBusy] = useState<Set<string>>(new Set());

  // candidates / test records / chatroom (shared saved records, no secure accounts)
  const [session, setSession] = useState<Session>(() => JSON.parse(sessionStorage.getItem("jw-session") || "null"));
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [testRecords, setTestRecords] = useState<TestRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [dataMsg, setDataMsg] = useState<string | null>(null);
  const savedTestRef = useRef("");
  const currentCandidate = session?.kind === "candidate"
    ? candidates.find((c) => c.id === session.candidateId)
    : undefined;
  const blocked = session?.kind === "candidate" && currentCandidate?.status === "Inactive";
  const go = (v: string) => { setView(v as View); window.scrollTo({ top: 0, behavior: "smooth" }); };

  // test state
  const [testLevel, setTestLevel] = useState(0);
  const [testSet, setTestSet] = useState(0);
  const [testCount, setTestCount] = useState(10);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [finishedAt, setFinishedAt] = useState("");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    document.title = "10000 Special English Words — JOJO TUITION CENTER";
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("actions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "records.list", args: { collection: "favourites" } }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || json.error) throw new Error(json?.error || "load failed");
        const m = new Map<string, string>();
        for (const r of json.data.records as { id: string; value: { word?: string } }[]) {
          if (r.value?.word && !m.has(r.value.word)) m.set(r.value.word, r.id);
        }
        setFavs(m);
      } catch {
        /* favourites unavailable in preview; stars still attempt to save */
      }
    })();
  }, []);

  const reloadData = async () => {
    const [c, r, m, n] = await Promise.all([
      listCollection<Candidate>("candidates"),
      listCollection<TestRecord>("testRecords"),
      listCollection<ChatMessage>("chatMessages"),
      listCollection<NotificationItem>("notifications"),
    ]);
    setCandidates(c);
    setTestRecords([...r].reverse());
    setChatMessages(m);
    setNotifications([...n].reverse());
  };
  useEffect(() => {
    reloadData().catch(() => setDataMsg("Saved candidates / records / chat could not be loaded right now."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signupCandidate = async (value: Omit<Candidate, "id">): Promise<string | null> => {
    try {
      const created = await api("records.create", {
        collection: "candidates", value,
        idempotency_key: `candidate-${value.name.toLowerCase()}-${Date.now()}`,
      }) as { id: string };
      await reloadData();
      setSession({ kind: "candidate", candidateId: created.id });
      setView("profile");
      setDemoOpen(true);
      return null;
    } catch {
      return "Account saved نه ٿي سگهيو. Internet check ڪري ٻيهر ڪوشش ڪريو.";
    }
  };
  const toggleCandidate = async (c: Candidate) => {
    const { id, ...value } = c;
    try {
      await api("records.replace", {
        collection: "candidates", id,
        value: { ...value, status: c.status === "Active" ? "Inactive" : "Active" },
      });
      await reloadData();
    } catch { setDataMsg("Status change saved نه ٿي سگهيو. ٻيهر ڪوشش ڪريو."); }
  };
  const updateCandidate = async (c: Candidate, patch: Partial<Candidate>) => {
    const { id, ...value } = c;
    await api("records.replace", { collection: "candidates", id, value: { ...value, ...patch } });
    await reloadData();
  };
  const toggleAdmission = async (c: Candidate) => {
    try {
      await updateCandidate(c, c.admitted
        ? { admitted: false }
        : { admitted: true, unlockedDay: Math.max(1, c.unlockedDay || 0) });
    } catch { setDataMsg("Admission status saved نه ٿي سگهيو. ٻيهر ڪوشش ڪريو."); }
  };
  const unlockNextTopic = async (topicIdx: number) => {
    const c = currentCandidate;
    if (!c || !c.admitted) return;
    const next = Math.min(BOOKLET.length, topicIdx + 2);
    if ((c.unlockedDay || 1) >= next) return;
    try { await updateCandidate(c, { unlockedDay: next }); }
    catch { setDataMsg("Next topic unlock saved نه ٿي سگهيو. ٻيهر ڪوشش ڪريو."); }
  };
  const sendNotification = async (text: string): Promise<string | null> => {
    const now = new Date();
    try {
      await api("records.create", {
        collection: "notifications",
        value: { text, date: now.toLocaleDateString("en-GB"), time: now.toLocaleTimeString("en-US") },
        idempotency_key: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      setNotifications([...(await listCollection<NotificationItem>("notifications"))].reverse());
      return null;
    } catch {
      return "Notification saved نه ٿي سگهي. Internet check ڪري ٻيهر ڪوشش ڪريو.";
    }
  };
  const deleteNotification = async (n: NotificationItem) => {
    try {
      await api("records.delete", { collection: "notifications", id: n.id });
      setNotifications([...(await listCollection<NotificationItem>("notifications"))].reverse());
    } catch { setDataMsg("Notification delete نه ٿي سگهي."); }
  };
  const deleteCandidate = async (c: Candidate) => {
    try {
      await api("records.delete", { collection: "candidates", id: c.id });
      await reloadData();
    } catch { setDataMsg("Candidate delete نه ٿي سگهيو. ٻيهر ڪوشش ڪريو."); }
  };
  const saveTestRecord = async (topic: string, score: number, total: number) => {
    const now = new Date();
    try {
      await api("records.create", {
        collection: "testRecords",
        value: {
          candidate: session?.kind === "admin" ? "Nadeem (Admin)" : currentCandidate?.name || "Guest",
          candidateId: currentCandidate?.id || "",
          topic, score, total,
          date: now.toLocaleDateString("en-GB"),
          time: now.toLocaleTimeString("en-US"),
        },
        idempotency_key: `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      setTestRecords([...(await listCollection<TestRecord>("testRecords"))].reverse());
    } catch { setDataMsg("Test record saved نه ٿي سگهيو. ٻيهر ڪوشش ڪريو."); }
  };
  const sendChat = async (text: string): Promise<string | null> => {
    const now = new Date();
    try {
      await api("records.create", {
        collection: "chatMessages",
        value: {
          name: session?.kind === "admin" ? "Nadeem" : currentCandidate?.name || "Guest",
          avatar: session?.kind === "admin" ? "👑" : currentCandidate?.avatar || "🎓",
          color: session?.kind === "admin" ? "#b45309" : currentCandidate?.color || "#0a7a4b",
          role: session?.kind === "admin" ? "admin" : "candidate",
          text,
          date: now.toLocaleDateString("en-GB"),
          time: now.toLocaleTimeString("en-US"),
        },
        idempotency_key: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      setChatMessages(await listCollection<ChatMessage>("chatMessages"));
      return null;
    } catch {
      return "Message saved نه ٿي سگهيو. Internet check ڪري ٻيهر ڪوشش ڪريو.";
    }
  };
  const deleteChat = async (m: ChatMessage) => {
    try {
      await api("records.delete", { collection: "chatMessages", id: m.id });
      setChatMessages(await listCollection<ChatMessage>("chatMessages"));
    } catch { setDataMsg("Message delete نه ٿي سگهيو."); }
  };
  const logout = () => { signOut(); setSession(null); setDemoOpen(false); setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const toggleFav = async (word: string) => {
    if (favBusy.has(word)) return;
    const existingId = favs.get(word);
    setFavBusy((s) => new Set(s).add(word));
    setFavMsg(null);
    // optimistic, rolled back if the save fails
    setFavs((m) => { const n = new Map(m); if (existingId) n.delete(word); else n.set(word, "pending"); return n; });
    try {
      if (existingId && existingId !== "pending") {
        const res = await fetch("actions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "records.delete", args: { collection: "favourites", id: existingId } }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || json.error) throw new Error(json?.error || "delete failed");
      } else {
        const res = await fetch("actions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "records.create",
            args: { collection: "favourites", value: { word }, idempotency_key: `fav-${word}-${Date.now()}` },
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || json.error) throw new Error(json?.error || "save failed");
        const id = (json.data as { id: string }).id;
        setFavs((m) => new Map(m).set(word, id));
      }
    } catch {
      setFavs((m) => { const n = new Map(m); if (existingId) n.set(word, existingId); else n.delete(word); return n; });
      setFavMsg("Favourite could not be saved right now. Please try again.");
    } finally {
      setFavBusy((s) => { const n = new Set(s); n.delete(word); return n; });
    }
  };

  const counts = useMemo(() => {
    const byLevel = new Map<number, number>(), byCat = new Map<string, number>(), bySet = new Map<number, number>();
    for (const e of ENTRIES) {
      byLevel.set(e.level, (byLevel.get(e.level) ?? 0) + 1);
      byCat.set(e.cat, (byCat.get(e.cat) ?? 0) + 1);
      bySet.set(e.set, (bySet.get(e.set) ?? 0) + 1);
    }
    return { byLevel, byCat, bySet };
  }, []);

  const pool = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ENTRIES.filter((e) => !closed(e.level));
    if (q) list = list.filter((e) => e.en.toLowerCase().includes(q) || e.sd.includes(query.trim()));
    else {
      if (level) list = list.filter((e) => e.level === level);
      if (cat !== "All") list = list.filter((e) => e.cat === cat);
      if (setNo) list = list.filter((e) => e.set === setNo);
      if (day) list = list.filter((e) => e.day === day);
    }
    if (favOnly) list = list.filter((e) => favs.has(e.en));
    return list;
  }, [query, level, cat, setNo, day, favOnly, favs]);

  // Booklet favourites (e.g. proverbs, phrasal verbs) that are not in the Words list
  const bookletFavs = useMemo(() => {
    if (!favOnly) return [];
    const inWords = new Set(ENTRIES.map((e) => e.en));
    const seen = new Set<string>();
    return BOOKLET.flatMap((t) => t.items.map((it) => ({ ...it, title: t.title })))
      .filter((it) => favs.has(it.e) && !inWords.has(it.e) && !seen.has(it.e) && seen.add(it.e));
  }, [favOnly, favs]);

  const pageCount = Math.max(1, Math.ceil(pool.length / 50));
  const safePage = Math.min(page, pageCount);
  const pageWords = pool.slice((safePage - 1) * 50, safePage * 50);
  const resetPage = () => setPage(1);

  /* ---------- voice ---------- */
  const pickVoice = (langs: string[]) => {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    for (const l of langs) {
      const v = voices.find((x) => x.lang.toLowerCase().startsWith(l));
      if (v) return v;
    }
    return undefined;
  };
  const speak = (text: string, kind: "en" | "sd", key: string) => {
    if (!("speechSynthesis" in window)) {
      setVoiceMsg("Voice is not available in this browser. Please turn Internet ON and try again for online voice.");
      return;
    }
    if (window.speechSynthesis.getVoices().length === 0) {
      setVoiceMsg("Total Voices: 0 — no installed voices found. Please turn Internet ON for online voice fallback, wait a few seconds, then tap the voice button again.");
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (kind === "en") {
      u.lang = "en-US";
      u.voice = pickVoice(["en-us", "en-gb", "en"]) ?? null;
      u.rate = 0.72;
    } else {
      const v = pickVoice(["sd", "ur-pk", "ur"]);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "ur-PK";
      u.rate = 0.8;
    }
    u.onend = () => setSpeaking("");
    u.onerror = () => setSpeaking("");
    setSpeaking(key);
    window.speechSynthesis.speak(u);
  };
  const speakBoth = (en: string, sd: string, key: string) => {
    if (!("speechSynthesis" in window)) {
      setVoiceMsg("Voice is not available in this browser. Please turn Internet ON and try again for online voice.");
      return;
    }
    if (window.speechSynthesis.getVoices().length === 0) {
      setVoiceMsg("Total Voices: 0 — no installed voices found. Please turn Internet ON for online voice fallback, wait a few seconds, then tap again.");
    }
    window.speechSynthesis.cancel();
    const enText = en.replace(/—/g, ", ").trim();
    const uEn = new SpeechSynthesisUtterance(enText);
    uEn.lang = "en-GB";
    uEn.voice = pickVoice(["en-gb", "en-us", "en"]) ?? null;
    uEn.rate = 0.85;
    const speakSd = () => {
      if (!sd.trim()) { setSpeaking(""); return; }
      const uSd = new SpeechSynthesisUtterance(sd.trim());
      const v = pickVoice(["sd", "ur-pk", "ur"]);
      if (v) { uSd.voice = v; uSd.lang = v.lang; } else uSd.lang = "ur-PK";
      uSd.rate = 0.8;
      uSd.onend = () => setSpeaking("");
      uSd.onerror = () => setSpeaking("");
      window.speechSynthesis.speak(uSd);
    };
    uEn.onend = speakSd;
    uEn.onerror = speakSd;
    setSpeaking(key);
    window.setTimeout(() => window.speechSynthesis.speak(uEn), 40);
  };
  const checkVoices = () => {
    if (!("speechSynthesis" in window)) {
      setVoiceMsg("Voice is not available in this browser. Please turn Internet ON and try again for online voice.");
      return;
    }
    const report = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) {
        setVoiceMsg("Total Voices: 0 — no installed voices found. Please turn Internet ON for online voice fallback, wait a few seconds, then tap Check Voices again.");
        return false;
      }
      const en = voices.filter((x) => x.lang.toLowerCase().startsWith("en")).length;
      const sd = voices.filter((x) => /^(sd|ur)/i.test(x.lang)).length;
      setVoiceMsg(`Total Voices: ${voices.length}. English voices: ${en} · Sindhi/Urdu-script voices: ${sd}. Playing a test sound…`);
      return true;
    };
    if (report()) speak("Welcome to Jojo Tuition Center. Let us learn special English words.", "en", "test");
    else window.speechSynthesis.onvoiceschanged = () => { if (report()) speak("Voices are ready.", "en", "test"); };
  };

  /* ---------- test ---------- */
  const startTest = () => {
    let scope = ENTRIES.filter((e) => !closed(e.level));
    if (testLevel) scope = scope.filter((e) => e.level === testLevel);
    if (testSet) scope = scope.filter((e) => e.set === testSet);
    const chosen = shuffle(scope).slice(0, Math.min(testCount, scope.length));
    const qs: Question[] = chosen.map((entry) => {
      const similar = scope.filter((e) => e.cat === entry.cat && e.sd !== entry.sd);
      const rest = ENTRIES.filter((e) => e.cat === entry.cat && e.sd !== entry.sd);
      const wrong = shuffle(similar.length >= 3 ? similar : rest)
        .filter((e, i, a) => a.findIndex((x) => x.sd === e.sd) === i)
        .slice(0, 3)
        .map((e) => e.sd);
      return { entry, options: shuffle([entry.sd, ...wrong]) };
    });
    setQuestions(qs); setQIndex(0); setPicked(null); setAnswers([]); setFinishedAt("");
  };
  const answer = (opt: string) => {
    if (!questions || picked) return;
    const q = questions[qIndex];
    setPicked(opt);
    setAnswers([...answers, { entry: q.entry, picked: opt, correct: opt === q.entry.sd }]);
    timer.current = window.setTimeout(() => {
      setPicked(null);
      if (qIndex + 1 >= questions.length) {
        setFinishedAt(new Date().toLocaleString());
        setQIndex(questions.length);
      } else setQIndex(qIndex + 1);
    }, 800);
  };
  const score = answers.filter((a) => a.correct).length;
  useEffect(() => {
    if (!questions || qIndex < questions.length || !finishedAt) return;
    if (savedTestRef.current === finishedAt) return;
    savedTestRef.current = finishedAt;
    const topic = `10000 Words${testLevel ? ` · ${levelOf(testLevel).label} ${levelOf(testLevel).sub}` : " · All Levels"}${testSet ? ` · Set ${testSet}` : ""}`;
    void saveTestRecord(topic, score, questions.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAt, qIndex]);
  const heading =
    view === "home" ? "Candidate Login · Sign Up · Admin" :
    view === "admin" ? "Admin Dashboard — Nadeem" :
    view === "profile" ? "My Dashboard — Proforma" :
    view === "chat" ? "Chatroom" :
    view === "sindhi" ? "سنڌي سيڪشن — جواب Solutions سان" :
    view === "booklet" ? "English Booklet" :
    view === "thousand" ? "1000 Words — هزار لفظ (1–1000)" :
    view === "verbs" ? "Verb Forms V1–V5 — فعل جا فارم" :
    view === "test" ? "Special Word Test" :
    view === "daily" ? "Daily Plan — 50 Special Words a Day" :
    query.trim() ? "Search Results" : favOnly ? "Favourite Words" : "Special English Words";

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-2 text-sm font-extrabold transition active:scale-95 ${active ? "bg-[var(--ink)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`;

  return (
    <div
      data-safe-area-inset-root="true"
      className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}
    >
      <header
        data-safe-area-sticky-top="true"
        className="sticky z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur"
        style={{ top: "var(--safe-area-inset-top)" }}
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-extrabold tracking-wide text-[var(--green-dark)]">
            <span className="flex items-center gap-1.5"><GraduationCap size={20} className="text-[var(--green)]" /> JOJO TUITION CENTER</span>
            <a href="tel:+923413113193" className="text-[var(--muted)]">📞 03413113193</a>
            {session && (
              <span className="rounded-full bg-[var(--green-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--green-dark)]">
                {session.kind === "admin" ? "👑 Nadeem (Admin)" : `${currentCandidate?.avatar || "🎓"} ${currentCandidate?.name || "Candidate"}`}
              </span>
            )}
          </span>
          <nav className="ml-auto flex flex-wrap justify-end gap-1.5" aria-label="Main">
            {([
              ["home", Home, "Login"],
              ["words", BookOpen, "Words"],
              ["thousand", BookOpen, "1000 Words"],
              ["verbs", ListChecks, "Verb Forms V1–V5"],
              ["booklet", GraduationCap, "Booklet"],
              ["sindhi", BookOpen, "سنڌي سيڪشن"],
              ["test", ListChecks, "Test"],
              ["daily", CalendarDays, "Daily Plan"],
              ["chat", MessageCircle, "Chatroom"],
            ] as const).map(([v, Icon, label]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${view === v ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}
              >
                <Icon size={16} /> <span className={v === "sindhi" ? "sd text-base leading-none" : ""} dir={v === "sindhi" ? "rtl" : undefined} lang={v === "sindhi" ? "sd" : undefined}>{label}</span>
              </button>
            ))}
            {session?.kind === "admin" && (
              <button onClick={() => setView("admin")} className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${view === "admin" ? "bg-[#b45309] text-white shadow" : "bg-white text-[#92400e] ring-1 ring-[var(--line)]"}`}>
                <LayoutDashboard size={16} /> Dashboard
              </button>
            )}
            {session?.kind === "candidate" && (
              <button onClick={() => setView("profile")} className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${view === "profile" ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}>
                <LayoutDashboard size={16} /> My Dashboard
              </button>
            )}
            {session && (
              <button onClick={logout} className="flex items-center gap-1.5 rounded-full bg-[#dc2626] px-3 py-2 text-sm font-extrabold text-white shadow transition active:scale-95">
                <LogOut size={16} /> Sign Out
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16">
        {blocked ? (
          <section className="pop mt-10 rounded-[1.75rem] bg-[var(--surface)] p-6 text-center shadow-sm ring-2 ring-red-300 sm:p-10">
            <p className="text-6xl" aria-hidden="true">⛔</p>
            <h1 className="sd mt-3 text-[clamp(1.5rem,6vw,2.3rem)] font-bold leading-relaxed" dir="rtl" lang="sd">
              Admin ne account inactive kayo ahe, app use natho kare sagho, rabto kayo 03413113193
            </h1>
            <p className="mt-2 font-bold text-[var(--muted)] [overflow-wrap:anywhere]">{currentCandidate?.name} · {currentCandidate?.cls} · Inactive</p>
            <a href="tel:+923413113193" className="mt-5 inline-block rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow">📞 03413113193</a>
            <div>
              <button onClick={logout} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#dc2626] px-6 py-3 font-extrabold text-white shadow transition active:scale-95">
                <LogOut size={17} /> Sign Out / Log Out
              </button>
            </div>
          </section>
        ) : (
        <>
        {view === "home" && (
          <section aria-label="Total Statistics" className="mt-4">
            <h2 className="flex flex-wrap items-baseline gap-x-2 text-[clamp(1.4rem,5vw,2rem)] font-extrabold">
              📊 <span className="sd" dir="rtl" lang="sd">ڪل انگ اکر</span>
              <span className="text-[var(--green-dark)]">Total Statistics</span>
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <button onClick={() => go("words")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #0a7a4b" }}>
                <span className="block text-2xl" aria-hidden="true">📚</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">ڪل لفظ</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Total Words</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[var(--green)]">{TOTAL.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">Words section →</span>
              </button>
              <button onClick={() => go("thousand")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #0369a1" }}>
                <span className="block text-2xl" aria-hidden="true">🔢</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">هزار لفظ</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">1000 Words</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#0369a1]">{THOUSAND_COUNT.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">1–1000 · 20 sets × 50 →</span>
              </button>
              <button onClick={() => go("booklet")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #0891b2" }}>
                <span className="block text-2xl" aria-hidden="true">📖</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">Booklet موضوع</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Booklet Topics</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#0891b2]">{BOOKLET_TOPICS.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]"><span className="sd" dir="rtl" lang="sd">اصل</span> Base {BOOKLET_BASE_TOPIC_COUNT} + Part 2/3 &amp; Topics 21–112 {BOOKLET_NEW_TOPIC_COUNT} →</span>
              </button>
              <button onClick={() => go("booklet")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #7c3aed" }}>
                <span className="block text-2xl" aria-hidden="true">📖</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">Booklet لفظ</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Booklet Words</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#7c3aed]">{BOOKLET_WORDS.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">Base {BOOKLET_BASE_ORIGINAL_COUNT.toLocaleString()} + <span className="sd" dir="rtl" lang="sd">نوان لفظ</span> NEW {BOOKLET_BASE_ADDED_COUNT.toLocaleString()} = {BOOKLET_BASE_WORD_COUNT.toLocaleString()} · Part 2/3 &amp; 21–112 {BOOKLET_NEW_WORD_COUNT.toLocaleString()} →</span>
              </button>
              <button onClick={() => go("verbs")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #db2777" }}>
                <span className="block text-2xl" aria-hidden="true">🏃</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">Verb Forms ڪل</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Total Verbs</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#db2777]">{VERBS.length.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">Regular: {VERBS.filter((v) => v.kind === "Regular").length.toLocaleString()} • Irregular: {VERBS.filter((v) => v.kind === "Irregular").length.toLocaleString()}</span>
              </button>
              <button onClick={() => go("sindhi")} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #ea580c" }}>
                <span className="block text-2xl" aria-hidden="true">📝</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">سنڌي سيڪشن</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Sindhi Section</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#ea580c]">{SINDHI_ITEM_COUNT.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">items · {SINDHI_LESSON_COUNT.toLocaleString()} lessons →</span>
              </button>
              <button onClick={() => { setFavOnly(true); resetPage(); go("words"); }} className="rounded-3xl bg-[var(--surface)] p-4 text-left shadow-sm ring-1 ring-[var(--line)] transition active:scale-95" style={{ borderTop: "6px solid #d97706" }}>
                <span className="block text-2xl" aria-hidden="true">⭐</span>
                <span className="sd mt-1 block text-lg font-bold leading-relaxed text-[var(--green-dark)]" dir="rtl" lang="sd">پسنديده لفظ</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">Favourites</span>
                <span className="mt-1 block text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none text-[#d97706]">{favs.size.toLocaleString()}</span>
                <span className="mt-1 block text-xs font-bold text-[var(--muted)]">saved words →</span>
              </button>
              <button onClick={() => go("words")} className="col-span-2 rounded-3xl bg-[var(--marigold)] p-4 text-left shadow-md ring-2 ring-[#b45309] transition active:scale-[.98] sm:col-span-3" style={{ borderTop: "6px solid #b45309" }}>
                <span className="block text-2xl" aria-hidden="true">🏆</span>
                <span className="sd mt-1 block text-xl font-bold leading-relaxed text-[#4a3200]" dir="rtl" lang="sd">سڀ گڏ</span>
                <span className="block text-sm font-extrabold uppercase tracking-wide text-[#7c4a00]">Grand Total</span>
                <span className="mt-1 block text-[clamp(2.4rem,10vw,3.4rem)] font-extrabold leading-none text-[#4a3200]">{(TOTAL + THOUSAND_COUNT + BOOKLET_WORDS + VERBS.length).toLocaleString()}</span>
                <span className="mt-1 block text-sm font-extrabold text-[#7c4a00]">Words ({TOTAL.toLocaleString()}) + 1000 Words ({THOUSAND_COUNT.toLocaleString()}) + Booklet Words ({BOOKLET_WORDS.toLocaleString()}) + Verb Forms ({VERBS.length.toLocaleString()})</span>
              </button>
            </div>
          </section>
        )}

        {view !== "booklet" && (
        <section className="hero-pattern mt-4 rounded-[1.75rem] px-5 py-6 text-white shadow-lg sm:px-8 sm:py-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--marigold)]">10000 Special English Words · Class 6–12 · Board &amp; Job Tests</p>
          <h1 className="mt-1 text-[clamp(1.7rem,6vw,2.8rem)] font-extrabold leading-tight">{heading}</h1>
          <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="leading-none">
              <span className="font-bold">Words Total:</span>
              <span className="text-[clamp(2.4rem,9vw,3.8rem)] font-extrabold text-[var(--marigold)]">{TOTAL.toLocaleString()}</span>
            </p>
            <p className="sd pb-1 text-xl" dir="rtl" lang="sd">خاص انگريزي لفظ — سنڌي معنيٰ</p>
          </div>
          <p className="mt-2 font-semibold text-white/85">
            Goal: 10,000 words · {SET_COUNT} sets of 500 · {DAY_COUNT} days at 50 words a day · ASI, ASF, PST, JST, SST, CSS/PMS style · 📞 03413113193
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {LEVELS.map((l) => (
              <span key={l.n} className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold ring-1 ring-white/30">
                {l.label} {l.sub}: {(counts.byLevel.get(l.n) ?? 0).toLocaleString()}
              </span>
            ))}
            <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold ring-1 ring-white/30">★ Favourites: {favs.size}</span>
          </div>
          <p className="mt-3 inline-block rounded-full bg-[var(--marigold)] px-4 py-1.5 font-extrabold text-[#4a3200]">
            Words: {TOTAL.toLocaleString()} • 1000 Words: {THOUSAND_COUNT.toLocaleString()} • Booklet: {BOOKLET_WORDS.toLocaleString()} words / {BOOKLET_TOPICS} topics (Base {BOOKLET_BASE_ORIGINAL_COUNT.toLocaleString()} + <span className="sd" dir="rtl" lang="sd">نوان لفظ</span> NEW {BOOKLET_BASE_ADDED_COUNT.toLocaleString()} = {BOOKLET_BASE_WORD_COUNT.toLocaleString()}/{BOOKLET_BASE_TOPIC_COUNT} + Part 2/3 &amp; 21–112 {BOOKLET_NEW_WORD_COUNT.toLocaleString()}/{BOOKLET_NEW_TOPIC_COUNT})
          </p>

          {view === "words" && !shut("words") && (
            <label className="mt-5 flex items-center gap-2 rounded-2xl bg-white px-4 py-1 shadow-inner">
              <Search size={20} className="shrink-0 text-[var(--green)]" />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); resetPage(); }}
                placeholder="Search English or سنڌي… e.g. Abundant / گهڻو"
                className="w-full bg-transparent py-2.5 text-base font-semibold text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
                aria-label="Search English or Sindhi"
              />
              {query && (
                <button onClick={() => { setQuery(""); resetPage(); }} aria-label="Clear search" className="shrink-0 rounded-full bg-[var(--green-soft)] p-1.5 text-[var(--green-dark)]">
                  <X size={16} />
                </button>
              )}
            </label>
          )}

          <button onClick={checkVoices} className="mt-4 flex items-center gap-2 rounded-full bg-[var(--marigold)] px-4 py-2.5 font-extrabold text-[#4a3200] shadow transition active:scale-95">
            <Headphones size={18} /> Voice Test / Check Voices
          </button>
          {voiceMsg && <p className="pop mt-3 rounded-2xl bg-white/15 px-4 py-3 font-semibold ring-1 ring-white/30" role="status">{voiceMsg}</p>}
        </section>
        )}

        {dataMsg && (
          <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700 ring-1 ring-red-200" role="status">
            {dataMsg}{" "}
            <button onClick={() => { setDataMsg(null); reloadData().catch(() => setDataMsg("Saved data could not be loaded right now.")); }} className="underline underline-offset-2">Retry</button>
          </p>
        )}

        {view === "home" && (
          <AuthPanel
            candidates={candidates}
            session={session}
            current={currentCandidate}
            onLoginCandidate={signOut}
            onAdmin={signOut}
            onSignup={signupCandidate}
            onLogout={logout}
            go={go}
          />
        )}

        {view === "admin" && (
          <AdminDashboard candidates={candidates} records={testRecords} notifications={notifications} onToggle={toggleCandidate} onDelete={deleteCandidate} onAdmissionToggle={toggleAdmission} onSendNotification={sendNotification} onDeleteNotification={deleteNotification} />
        )}

        {view === "profile" && (
          currentCandidate
            ? <CandidateDashboard c={currentCandidate} records={testRecords} notifications={notifications} go={go} />
            : (
              <section className="mt-6 rounded-[1.75rem] bg-[var(--surface)] p-6 text-center shadow-sm ring-1 ring-[var(--line)]">
                <p className="text-lg font-bold">Pehriyan Candidate Login ya Sign Up kayo — proforma aen record hite disando.</p>
                <button onClick={() => go("home")} className="mt-4 rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow">Login / Sign Up</button>
              </section>
            )
        )}

        {view === "chat" && (
          <Chatroom messages={chatMessages} session={session} current={currentCandidate} onSend={sendChat} onDelete={deleteChat} go={go} />
        )}

        {shut(view) && <p className="rounded-3xl bg-white p-6 text-center text-xl font-extrabold text-black">🔒 هي حصو بند آهي. آنر کان Active ڪرايو.</p>}
        {view === "verbs" && !shut("verbs") && (
          <VerbFormsSection speak={speak} speaking={speaking} onSaveRecord={(topic, s, t) => void saveTestRecord(topic, s, t)} />
        )}

        {view === "thousand" && !shut("thousand") && (
          <ThousandWordsSection speak={speak} speaking={speaking} onSaveRecord={(topic, s, t) => void saveTestRecord(topic, s, t)} />
        )}

        {view === "sindhi" && !shut("sindhi") && <SindhiSection />}

        {view === "booklet" && !shut("booklet") && (
          <BookletSection speak={speak} speakBoth={speakBoth} speaking={speaking} candidate={currentCandidate} isAdmin={session?.kind === "admin"} notifications={notifications} onSaveRecord={(topic, s, t) => void saveTestRecord(topic, s, t)} onPassTopic={(i) => void unlockNextTopic(i)} favs={favs} onToggleFav={(w) => void toggleFav(w)} />
        )}

        {view === "words" && !shut("words") && (
          <>
            <section className="mt-5 space-y-3" aria-label="Filters">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <button
                  onClick={() => { setLevel(0); resetPage(); }}
                  className="rounded-2xl px-2 py-2.5 text-center shadow-sm transition active:scale-95"
                  style={{ background: level === 0 ? "var(--ink)" : "var(--surface)", color: level === 0 ? "#fff" : "var(--ink)", borderTop: "5px solid var(--ink)" }}
                >
                  <span className="block font-extrabold leading-tight">All Levels</span>
                  <span className={`block text-xs font-bold ${level === 0 ? "text-white/85" : "text-[var(--muted)]"}`}>{TOTAL.toLocaleString()} words</span>
                </button>
                {LEVELS.map((l) => (
                  <button
                    key={l.n}
                    disabled={closed(l.n)} title={closed(l.n) ? "🔒" : ""} onClick={() => { setLevel(l.n); resetPage(); }}
                    className="rounded-2xl px-2 py-2.5 text-center shadow-sm transition active:scale-95"
                    style={{ background: level === l.n ? l.color : "var(--surface)", color: level === l.n ? "#fff" : "var(--ink)", borderTop: `5px solid ${l.color}` }}
                  >
                    <span className="block font-extrabold leading-tight">{l.label}</span>
                    <span className={`block text-xs font-bold ${level === l.n ? "text-white/85" : "text-[var(--muted)]"}`}>{l.sub} · {(counts.byLevel.get(l.n) ?? 0).toLocaleString()}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5" aria-label="Categories">
                {["All", ...CATEGORIES].map((c) => (
                  <button key={c} onClick={() => { setCat(c); resetPage(); }} className={chip(cat === c)}>
                    {c}{c !== "All" ? ` (${(counts.byCat.get(c) ?? 0).toLocaleString()})` : ""}
                  </button>
                ))}
                <button
                  onClick={() => { setFavOnly(!favOnly); resetPage(); }}
                  className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-extrabold transition active:scale-95 ${favOnly ? "bg-[var(--marigold)] text-[#4a3200] shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}
                >
                  <Star size={15} fill={favOnly ? "currentColor" : "none"} /> Favourites ({favs.size})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" aria-label="Sets">
                <span className="font-extrabold text-[var(--muted)]">Set (500 words):</span>
                <button onClick={() => { setSetNo(0); setDay(0); resetPage(); }} className={chip(setNo === 0 && day === 0)}>All Sets</button>
                {Array.from({ length: SET_COUNT }, (_, i) => i + 1).map((s) => (
                  <button key={s} onClick={() => { setSetNo(s); setDay(0); resetPage(); }} className={chip(setNo === s)}>
                    Set {s} ({counts.bySet.get(s) ?? 0})
                  </button>
                ))}
              </div>

              {day > 0 && (
                <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--green-soft)] px-4 py-3 font-bold text-[var(--green-dark)]">
                  Day {day} — words {(day - 1) * 50 + 1} to {Math.min(day * 50, TOTAL)}
                  <button onClick={() => { setDay(0); resetPage(); }} className="ml-auto rounded-full bg-white px-3 py-1 text-sm font-extrabold shadow-sm">Show all</button>
                </p>
              )}
              {favMsg && <p className="rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700 ring-1 ring-red-200" role="status">{favMsg}</p>}
            </section>

            <p className="mt-5 font-bold text-[var(--muted)]" role="status">
              {pool.length.toLocaleString()} {pool.length === 1 ? "word" : "words"}
              {query.trim() ? ` matching “${query.trim()}”` : ""}
              {pool.length > 0 ? ` · Page ${safePage} of ${pageCount} · showing ${(safePage - 1) * 50 + 1}–${Math.min(safePage * 50, pool.length)}` : ""}
            </p>

            {pool.length === 0 && bookletFavs.length === 0 ? (
              <p className="mt-6 rounded-3xl bg-white px-5 py-10 text-center text-lg font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">
                {favOnly ? "No favourite words yet. Tap the star on any word." : "No word found. Try another spelling."}
              </p>
            ) : pool.length === 0 ? null : (
              <ol className="mt-3 space-y-2.5">
                {pageWords.map((e) => {
                  const color = levelOf(e.level).color;
                  const isFav = favs.has(e.en);
                  return (
                    <li key={e.en} className="word-row flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 shadow-sm ring-1 ring-[var(--line)]" style={{ borderLeft: `6px solid ${color}` }}>
                      <div className="min-w-0 flex-1">
                        <p className="text-[clamp(1.15rem,4.5vw,1.45rem)] font-extrabold leading-snug [overflow-wrap:anywhere]">
                          <span className="mr-1.5 text-sm font-bold text-[var(--muted)]">{e.idx + 1}.</span>{e.en}
                        </p>
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                          {levelOf(e.level).label} · {levelOf(e.level).sub} · {e.cat} · {e.topic} · Set {e.set}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <button
                            onClick={() => speak(e.en, "en", `en-${e.en}`)}
                            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold transition active:scale-95 ${speaking === `en-${e.en}` ? "bg-[var(--marigold)] text-[#4a3200]" : "bg-[var(--green)] text-white"}`}
                            aria-label={`Listen to ${e.en} in English`}
                          >
                            <Volume2 size={15} /> English
                          </button>
                          <button
                            onClick={() => speak(e.sd, "sd", `sd-${e.en}`)}
                            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold ring-1 transition active:scale-95 ${speaking === `sd-${e.en}` ? "bg-[var(--marigold)] text-[#4a3200] ring-transparent" : "bg-white text-[var(--green-dark)] ring-[var(--green)]"}`}
                            aria-label={`Listen to Sindhi meaning of ${e.en}`}
                          >
                            <Volume2 size={15} /> <span className="sd" dir="rtl" lang="sd">سنڌي</span>
                          </button>
                          <button
                            onClick={() => toggleFav(e.en)}
                            disabled={favBusy.has(e.en)}
                            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold ring-1 transition active:scale-95 disabled:opacity-50 ${isFav ? "bg-[var(--marigold)] text-[#4a3200] ring-transparent" : "bg-white text-[var(--green-dark)] ring-[var(--line)]"}`}
                            aria-label={isFav ? `Remove ${e.en} from favourites` : `Save ${e.en} as favourite`}
                            aria-pressed={isFav}
                          >
                            <Star size={15} fill={isFav ? "currentColor" : "none"} /> {isFav ? "Saved" : "Favourite"}
                          </button>
                        </div>
                      </div>
                      <p className="sd min-w-[5.5rem] max-w-[45%] shrink-0 text-right text-[clamp(1.3rem,5.5vw,1.8rem)] font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">
                        {e.sd}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}

            {bookletFavs.length > 0 && (
              <>
                <h2 className="mt-7 text-2xl font-extrabold">📖 Booklet Favourites ({bookletFavs.length})</h2>
                <ol className="mt-3 space-y-2.5">
                  {bookletFavs.map((it) => (
                    <li key={it.e} className="word-row flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 shadow-sm ring-1 ring-[var(--line)]" style={{ borderLeft: "6px solid #db2777" }}>
                      <span className="text-3xl" aria-hidden="true">{it.p}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-extrabold leading-snug [overflow-wrap:anywhere]">{it.e}</p>
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)] [overflow-wrap:anywhere]">{it.title}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <button onClick={() => speakBoth(it.e, it.s, `fav-bk-${it.e}`)} className="flex items-center gap-1 rounded-full bg-[var(--green)] px-3 py-1.5 text-sm font-extrabold text-white transition active:scale-95" aria-label={`Listen to ${it.e}`}>
                            <Volume2 size={15} /> Listen
                          </button>
                          <button onClick={() => toggleFav(it.e)} disabled={favBusy.has(it.e)} className="flex items-center gap-1 rounded-full bg-[var(--marigold)] px-3 py-1.5 text-sm font-extrabold text-[#4a3200] transition active:scale-95 disabled:opacity-50" aria-label={`Remove ${it.e} from favourites`} aria-pressed="true">
                            <Star size={15} fill="currentColor" /> Saved
                          </button>
                        </div>
                      </div>
                      <p className="sd min-w-[5.5rem] max-w-[45%] shrink-0 text-right text-[clamp(1.2rem,5vw,1.7rem)] font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{it.s}</p>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {pageCount > 1 && (
              <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pages">
                <button
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  disabled={safePage === 1}
                  className="flex items-center gap-1 rounded-full bg-[var(--green)] px-4 py-2.5 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40"
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                {Array.from(new Set([1, safePage - 2, safePage - 1, safePage, safePage + 1, safePage + 2, pageCount].filter((p) => p >= 1 && p <= pageCount))).map((p) => (
                  <button key={p} onClick={() => setPage(p)} className={chip(p === safePage)} aria-current={p === safePage ? "page" : undefined}>{p}</button>
                ))}
                <button
                  onClick={() => setPage(Math.min(pageCount, safePage + 1))}
                  disabled={safePage === pageCount}
                  className="flex items-center gap-1 rounded-full bg-[var(--green)] px-4 py-2.5 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40"
                >
                  Next <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}

        {view === "test" && !shut("test") && (
          <section className="mt-6">
            {!questions && (
              <div className="pop rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
                <h2 className="text-2xl font-extrabold">Choose level</h2>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <button onClick={() => setTestLevel(0)} className="rounded-2xl px-2 py-2.5 font-extrabold shadow-sm transition active:scale-95" style={{ background: testLevel === 0 ? "var(--ink)" : "#fff", color: testLevel === 0 ? "#fff" : "var(--ink)", borderTop: "5px solid var(--ink)" }}>
                    All Levels<span className={`block text-xs font-bold ${testLevel === 0 ? "text-white/85" : "text-[var(--muted)]"}`}>{TOTAL.toLocaleString()} words</span>
                  </button>
                  {LEVELS.map((l) => (
                    <button key={l.n} disabled={closed(l.n)} title={closed(l.n) ? "🔒" : ""} onClick={() => setTestLevel(l.n)} className="rounded-2xl px-2 py-2.5 font-extrabold shadow-sm transition active:scale-95" style={{ background: testLevel === l.n ? l.color : "#fff", color: testLevel === l.n ? "#fff" : "var(--ink)", borderTop: `5px solid ${l.color}` }}>
                      {closed(l.n) ? "🔒 " : ""}{l.label}<span className={`block text-xs font-bold ${testLevel === l.n ? "text-white/85" : "text-[var(--muted)]"}`}>{l.sub} · {(counts.byLevel.get(l.n) ?? 0).toLocaleString()}</span>
                    </button>
                  ))}
                </div>
                <h2 className="mt-6 text-2xl font-extrabold">Choose set</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button onClick={() => setTestSet(0)} className={chip(testSet === 0)}>All Sets</button>
                  {Array.from({ length: SET_COUNT }, (_, i) => i + 1).map((s) => (
                    <button key={s} onClick={() => setTestSet(s)} className={chip(testSet === s)}>Set {s} ({counts.bySet.get(s) ?? 0})</button>
                  ))}
                </div>
                <h2 className="mt-6 text-2xl font-extrabold">How many questions?</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[10, 25, 50, 100].map((n) => (
                    <button key={n} onClick={() => setTestCount(n)} className={`rounded-full px-6 py-3 text-lg font-extrabold transition active:scale-95 ${testCount === n ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}>
                      {n} MCQs
                    </button>
                  ))}
                </div>
                <button onClick={startTest} className="mt-7 w-full rounded-full bg-[var(--marigold)] py-4 text-xl font-extrabold text-[#4a3200] shadow transition active:scale-[.98] sm:w-auto sm:px-12">
                  Start Test{testLevel ? ` · ${levelOf(testLevel).label}` : ""}{testSet ? ` · Set ${testSet}` : ""}
                </button>
              </div>
            )}

            {questions && qIndex < questions.length && (
              <div key={qIndex} className="pop rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-[var(--muted)]">
                  <span>Question {qIndex + 1} of {questions.length}</span>
                  <span>{levelOf(questions[qIndex].entry.level).label} · {questions[qIndex].entry.cat} · Set {questions[qIndex].entry.set}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--green-soft)]">
                  <div className="h-full rounded-full bg-[var(--green)] transition-all" style={{ width: `${((qIndex + (picked ? 1 : 0)) / questions.length) * 100}%` }} />
                </div>
                <p className="mt-6 text-center text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Choose the Sindhi meaning</p>
                <p className="mt-1 text-center text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-tight [overflow-wrap:anywhere]">{questions[qIndex].entry.en}</p>
                <button onClick={() => speak(questions[qIndex].entry.en, "en", "q")} className="mx-auto mt-2 flex items-center gap-1.5 rounded-full bg-[var(--green)] px-4 py-2 font-extrabold text-white transition active:scale-95">
                  <Volume2 size={16} /> Listen
                </button>
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {questions[qIndex].options.map((opt) => {
                    const isCorrect = opt === questions[qIndex].entry.sd;
                    const state = !picked ? "" : isCorrect ? "bg-[var(--green)] text-white ring-transparent" : opt === picked ? "bg-[#dc2626] text-white ring-transparent" : "bg-white opacity-50";
                    return (
                      <button
                        key={opt}
                        onClick={() => answer(opt)}
                        className={`sd flex items-center justify-between gap-2 rounded-3xl px-5 py-4 text-right text-2xl font-semibold ring-1 ring-[var(--line)] transition active:scale-[.98] ${state || "bg-white hover:ring-[var(--green)]"}`}
                        dir="rtl" lang="sd"
                      >
                        <span className="[overflow-wrap:anywhere]">{opt}</span>
                        {picked && isCorrect && <Check size={22} className="shrink-0" />}
                        {picked && opt === picked && !isCorrect && <X size={22} className="shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {questions && qIndex >= questions.length && (
              <div className="pop">
                <div className="rounded-[1.75rem] bg-[var(--surface)] p-6 text-center shadow-sm ring-1 ring-[var(--line)] sm:p-8">
                  <Trophy size={52} className="mx-auto text-[var(--marigold)]" />
                  <h2 className="mt-2 text-3xl font-extrabold">Test Finished!</h2>
                  <p className="mt-1 font-bold text-[var(--muted)]">
                    {testLevel ? `${levelOf(testLevel).label} ${levelOf(testLevel).sub}` : "All Levels"}{testSet ? ` · Set ${testSet}` : ""} · {finishedAt}
                  </p>
                  <p className="mt-4 leading-none">
                    <span className="text-[clamp(3rem,12vw,4.5rem)] font-extrabold text-[var(--green)]">{score}</span>
                    <span className="text-2xl font-extrabold text-[var(--muted)]"> / {questions.length}</span>
                  </p>
                  <div className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2 font-extrabold">
                    <span className="rounded-full bg-[var(--green-soft)] px-4 py-2 text-[var(--green-dark)]">✓ Correct: {score}</span>
                    <span className="rounded-full bg-red-50 px-4 py-2 text-red-700">✗ Wrong: {questions.length - score}</span>
                    <span className="rounded-full bg-amber-50 px-4 py-2 text-amber-800">{Math.round((score / questions.length) * 100)}%</span>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <button onClick={startTest} className="flex items-center gap-2 rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow transition active:scale-95">
                      <RotateCcw size={17} /> Test Again
                    </button>
                    <button onClick={() => setQuestions(null)} className="rounded-full bg-white px-6 py-3 font-extrabold text-[var(--green-dark)] ring-1 ring-[var(--line)] transition active:scale-95">
                      New Test
                    </button>
                  </div>
                </div>

                <h3 className="mt-7 text-2xl font-extrabold">Wrong words ({answers.filter((a) => !a.correct).length})</h3>
                {answers.every((a) => a.correct) ? (
                  <p className="mt-3 rounded-3xl bg-[var(--green-soft)] px-5 py-6 text-center text-lg font-extrabold text-[var(--green-dark)]">All correct — excellent!</p>
                ) : (
                  <ol className="mt-3 space-y-2.5">
                    {answers.filter((a) => !a.correct).map((a, i) => (
                      <li key={i} className="flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 ring-1 ring-red-200">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dc2626] text-white"><X size={18} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-lg font-extrabold leading-snug [overflow-wrap:anywhere]">{a.entry.en}</p>
                          <p className="font-semibold text-red-700">You chose: <span className="sd" dir="rtl" lang="sd">{a.picked}</span></p>
                        </div>
                        <p className="sd shrink-0 text-right text-2xl font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{a.entry.sd}</p>
                      </li>
                    ))}
                  </ol>
                )}

                <h3 className="mt-7 text-2xl font-extrabold">All your answers</h3>
                <ol className="mt-3 space-y-2.5">
                  {answers.map((a, i) => (
                    <li key={i} className={`flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 ring-1 ${a.correct ? "ring-[var(--line)]" : "ring-red-200"}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${a.correct ? "bg-[var(--green)]" : "bg-[#dc2626]"}`}>
                        {a.correct ? <Check size={18} /> : <X size={18} />}
                      </span>
                      <p className="min-w-0 flex-1 text-lg font-extrabold leading-snug [overflow-wrap:anywhere]">{i + 1}. {a.entry.en}</p>
                      <p className="sd shrink-0 text-right text-2xl font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{a.entry.sd}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}

        {view === "daily" && !shut("daily") && (
          <section className="mt-6">
            <p className="text-lg font-bold text-[var(--muted)]">
              {TOTAL.toLocaleString()} special words · 50 words a day = {DAY_COUNT} days
              <span className="block text-base">Full 10,000-word goal = 200 days. Sets of 500 words = 10 days per set.</span>
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: DAY_COUNT }, (_, d) => {
                const start = d * 50;
                const dayWords = ENTRIES.slice(start, start + 50).filter((e) => !closed(e.level));
                const first = dayWords[0];
                return (
                  <article key={d} className="rounded-[1.5rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]" style={{ borderTop: `6px solid ${levelOf(first.level).color}` }}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-2xl font-extrabold">Day {d + 1}</h2>
                      <span className="font-bold text-[var(--muted)]">Words {start + 1}–{start + dayWords.length} · Set {first.set}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{levelOf(first.level).label} · {levelOf(first.level).sub} · {first.cat}</p>
                    <p className="mt-2 font-semibold leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">
                      {dayWords.slice(0, 8).map((e) => e.en).join(" · ")}{dayWords.length > 8 ? " …" : ""}
                    </p>
                    <button
                      onClick={() => {
                        setDay(d + 1); setSetNo(0); setLevel(0); setCat("All"); setQuery(""); setFavOnly(false); resetPage(); setView("words");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="mt-4 rounded-full bg-[var(--green)] px-5 py-2.5 font-extrabold text-white shadow transition active:scale-95"
                    >
                      Study Day {d + 1} ({dayWords.length} words)
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <footer className="mt-12 text-center font-bold text-[var(--muted)]">
          JOJO TUITION CENTER · 📞 03413113193 · 10000 Special English Words · English → <span className="sd" dir="rtl" lang="sd">سنڌي</span>
          <span className="block">Designed by Nadeem Muhammed Sohu</span>
        </footer>
        </>
        )}
      </main>

      <button
        onClick={() => setDemoOpen(true)}
        className="floating-badge fixed bottom-4 right-4 z-40 rounded-full bg-gradient-to-r from-[#16a34a] to-[#0369a1] px-4 py-2.5 text-sm font-extrabold text-white shadow-xl transition active:scale-95"
      >
        🎬 Demo + Admission
      </button>
      <DemoPopup open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

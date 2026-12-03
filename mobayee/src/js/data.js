/* ============================================================
   داده‌های سند و قالب‌های آماده
   مبایعه‌نامه خرید و فروش زمین
   ============================================================ */
(function () {
  'use strict';

  let seq = 0;
  const uid = (p) => (p || 'n') + '-' + (++seq).toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- متن پیش‌فرض (همان متن کاربر) ---------- */
  function baseSections() {
    return [
      {
        id: uid('sec'), type: 'parties', template: 'parties', number: null,
        title: 'مشخصات طرفین قرارداد',
        roles: [
          {
            id: uid('role'), key: 'seller', label: 'فروشنده (بایع)',
            name: 'آقای حسینعلی رمضانی',
            fields: [
              { id: uid('f'), label: 'فرزند', value: 'رمضانعلی' },
              { id: uid('f'), label: 'متولد', value: '۱۳۲۴/۱۲/۱۲' },
              { id: uid('f'), label: 'شماره ملی', value: '۶۶۴۹۸۶۰۴۴۱' },
              { id: uid('f'), label: 'نشانی', value: '' }
            ],
            tagline: 'که از این پس در این قرارداد «فروشنده» نامیده می‌شود.'
          },
          {
            id: uid('role'), key: 'buyer', label: 'خریدار (مشتری)',
            name: 'آقای محسن رمضانی',
            fields: [
              { id: uid('f'), label: 'فرزند', value: '' },
              { id: uid('f'), label: 'متولد', value: '۱۳۶۱/۰۲/۱۴' },
              { id: uid('f'), label: 'شماره ملی', value: '' },
              { id: uid('f'), label: 'نشانی', value: '' }
            ],
            tagline: 'که از این پس در این قرارداد «خریدار» نامیده می‌شود.'
          }
        ],
        notes: [
          {
            id: uid('n'), label: 'تبصره',
            text: 'طرفین اقرار می‌نمایند که رابطه پدر و فرزندی میان ایشان برقرار بوده و معامله حاضر با قصد واقعی، اراده مستقل و رضایت کامل طرفین انجام می‌پذیرد.'
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'موضوع معامله و مشخصات ملک',
        body: [
          { id: uid('b'), type: 'para', text: 'موضوع این قرارداد عبارت است از فروش قطعی و انتقال کلیه حقوق مالکانه فروشنده نسبت به شش‌دانگ یک قطعه زمین به مساحت تقریبی ۲۰٬۰۰۰ مترمربع (بیست هزار مترمربع) با مشخصات زیر:' },
          { id: uid('b'), type: 'subhead', text: 'الف ـ مشخصات مکانی' },
          {
            id: uid('b'), type: 'fields', columns: 2, items: [
              { id: uid('f'), label: 'استان', value: '' },
              { id: uid('f'), label: 'شهرستان', value: '' },
              { id: uid('f'), label: 'روستا', value: 'قاسم‌آباد تهرانچی' },
              { id: uid('f'), label: 'نشانی', value: 'جاده گاز، خیابان بین مزارع، انتهای کوچه، بعد از دامداری شریف‌زاده', wide: true }
            ]
          },
          { id: uid('b'), type: 'subhead', text: 'ب ـ مشخصات ثبتی' },
          {
            id: uid('b'), type: 'fields', columns: 2, items: [
              { id: uid('f'), label: 'پلاک ثبتی اصلی', value: '۱۵۱' },
              { id: uid('f'), label: 'پلاک ثبتی فرعی', value: '۱۶ و ۱۹' }
            ]
          },
          { id: uid('b'), type: 'subhead', text: 'ج ـ حدود اربعه ملک' },
          {
            id: uid('b'), type: 'list', style: 'dash', items: [
              { id: uid('li'), text: 'شمالاً: ملک مرحوم محمد شیرازی.' },
              { id: uid('li'), text: 'جنوباً: ملک ورثه مرحوم غلامرضا کرد قره‌چولو.' },
              { id: uid('li'), text: 'شرقاً: جاده و حریم قنات.' },
              { id: uid('li'), text: 'غرباً: ملک مرحوم حاج علی‌اکبر رمضانی.' }
            ]
          },
          { id: uid('b'), type: 'note', label: 'تبصره ۱', text: 'فروشنده اقرار می‌نماید که مالک شش‌دانگ مورد معامله بوده و حق قانونی انتقال آن را داراست.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۲', text: 'مساحت اعلام‌شده تقریبی است و مساحت دقیق، حدود، موقعیت و مختصات ملک از طریق نقشه‌برداری و تهیه نقشه UTM و تطبیق با سوابق ثبتی مشخص خواهد شد.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۳', text: 'ملاک شناسایی و تعیین محدوده مورد معامله، مشخصات ثبتی، حدود قانونی، نقشه مورد تأیید مراجع ذی‌صلاح و توافقات معتبر طرفین خواهد بود.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۴', text: 'چنانچه مساحت نهایی با مساحت تقریبی اعلام‌شده متفاوت باشد، آثار حقوقی اختلاف مساحت مطابق ماده ۳۵۵ قانون مدنی و توافقات معتبر طرفین تعیین خواهد شد.' }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'ثمن معامله و نحوه پرداخت',
        body: [
          { id: uid('b'), type: 'para', text: 'ثمن قطعی معامله بابت فروش شش‌دانگ ملک موضوع ماده ۲، مبلغ:' },
          {
            id: uid('b'), type: 'fields', columns: 1, amount: true, items: [
              { id: uid('f'), label: 'مبلغ (عددی)', value: '', unit: 'ریال' },
              { id: uid('f'), label: 'به حروف', value: '', unit: 'ریال' }
            ]
          },
          { id: uid('b'), type: 'para', text: 'تعیین و مورد توافق طرفین قرار گرفت.' },
          { id: uid('b'), type: 'subhead', text: 'نحوه پرداخت' },
          { id: uid('b'), type: 'para', text: 'کل ثمن معامله به‌صورت نقدی و هم‌زمان با انعقاد و امضای این قرارداد توسط خریدار به فروشنده پرداخت می‌گردد.' },
          { id: uid('b'), type: 'para', text: 'فروشنده پس از دریافت کامل مبلغ فوق، با امضای ذیل این قرارداد و درج عبارت «ثمن معامله را به‌طور کامل دریافت کردم»، دریافت وجه را تأیید و اقرار می‌نماید.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۱', text: 'امضای اقرار به دریافت ثمن، منوط به پرداخت واقعی و کامل وجه است.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۲', text: 'در صورت پرداخت از طریق وجه نقد یا هر روش دیگر، طرفین باید رسید معتبر و قابل استناد دریافت و نگهداری نمایند.' },
          { id: uid('b'), type: 'note', label: 'تبصره ۳', text: 'چنانچه تمام ثمن در زمان امضای قرارداد پرداخت نشود، میزان پرداخت‌شده و مانده بدهی باید به‌طور دقیق در الحاقیه کتبی درج و به امضای طرفین برسد.' }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null, keepWithNext: true,
        title: 'اظهارات و تعهدات فروشنده',
        body: [
          { id: uid('b'), type: 'para', text: 'فروشنده ضمن امضای این قرارداد اقرار و تعهد می‌نماید:' },
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'مالک شش‌دانگ مورد معامله بوده و اختیار قانونی انتقال آن را دارد.' },
              { id: uid('li'), text: 'مورد معامله قبلاً به شخص دیگری فروخته نشده و نسبت به آن معامله معارض یا تعهد انتقال به غیر وجود ندارد.' },
              { id: uid('li'), text: 'ملک در زمان انعقاد قرارداد در رهن، بازداشت یا وثیقه اشخاص ثالث نبوده و فاقد هرگونه مانع قانونی انتقال است؛ مگر مواردی که به‌صراحت در این قرارداد ذکر شده باشد.' },
              { id: uid('li'), text: 'ملک موضوع معامله فاقد هرگونه حق یا ادعای اشخاص ثالث است؛ مگر حقوق قانونی و ارتفاقی موجود که در اسناد و مدارک ملک منعکس شده باشد.' },
              { id: uid('li'), text: 'فروشنده متعهد است کلیه اسناد، مدارک و مستندات مالکیت را برای بررسی و انجام تشریفات انتقال رسمی در اختیار خریدار قرار دهد.' },
              { id: uid('li'), text: 'فروشنده متعهد است در موعد مقرر در دفتر اسناد رسمی حاضر شده و کلیه اقدامات و امضاهای لازم جهت انتقال رسمی شش‌دانگ ملک را انجام دهد.' },
              { id: uid('li'), text: 'فروشنده مسئول پاسخگویی به دعاوی و ادعاهای اشخاص ثالث نسبت به حقوقی است که منشأ آن مربوط به قبل از تاریخ معامله بوده و ناشی از مالکیت یا تعهدات وی باشد.' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null, keepWithNext: true,
        title: 'تعهدات خریدار',
        body: [
          { id: uid('b'), type: 'para', text: 'خریدار متعهد می‌گردد:' },
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'ثمن معامله را مطابق ماده ۳ پرداخت نماید.' },
              { id: uid('li'), text: 'در موعد مقرر جهت انجام تشریفات انتقال رسمی در دفتر اسناد رسمی حاضر شود.' },
              { id: uid('li'), text: 'مدارک و اطلاعات هویتی و سایر مستندات مورد نیاز برای انتقال رسمی را ارائه نماید.' },
              { id: uid('li'), text: 'پس از تحویل قانونی ملک، مسئولیت حفاظت و نگهداری آن را بر عهده بگیرد.' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'تحویل و تسلیم ملک',
        body: [
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'فروشنده متعهد است ملک موضوع معامله را در تاریخ ............................ به خریدار تحویل دهد.' },
              { id: uid('li'), text: 'تحویل ملک باید به نحوی باشد که خریدار امکان تصرف و انتفاع قانونی از آن را داشته باشد.' },
              { id: uid('li'), text: 'وضعیت تصرف ملک، وجود اشخاص متصرف، زارع، بهره‌بردار، مستأجر یا هرگونه حقوق اشخاص ثالث باید هنگام تحویل مشخص و صورت‌جلسه گردد.' },
              { id: uid('li'), text: 'تحویل ملک با تنظیم صورت‌جلسه کتبی و امضای طرفین انجام خواهد شد.' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'تنظیم سند رسمی انتقال',
        body: [
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'طرفین متعهد می‌شوند در تاریخ ............................ در دفتر اسناد رسمی شماره ............................ واقع در ............................ حاضر شوند.' },
              { id: uid('li'), text: 'فروشنده مکلف است مقدمات و مدارک قانونی لازم برای انتقال رسمی شش‌دانگ ملک را فراهم نماید.' },
              { id: uid('li'), text: 'انتقال رسمی ملک با رعایت مقررات قانون الزام به ثبت رسمی معاملات اموال غیرمنقول و سایر قوانین و مقررات ثبتی انجام خواهد شد.' },
              { id: uid('li'), text: 'فروشنده متعهد است تا زمان انتقال رسمی، از هرگونه اقدام مغایر با حقوق خریدار نسبت به ملک خودداری نماید.' },
              { id: uid('li'), text: 'عدم حضور هر یک از طرفین در موعد مقرر، در صورت فراهم بودن مقدمات قانونی انتقال و ایفای تعهدات طرف مقابل، حسب مورد تخلف قراردادی محسوب خواهد شد.' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'هزینه‌ها و دیون مربوط به ملک',
        body: [
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'کلیه بدهی‌ها، عوارض، مالیات‌ها و تعهدات مربوط به ملک که منشأ آن مربوط به قبل از تاریخ تحویل باشد، بر عهده فروشنده خواهد بود؛ مگر آنکه طرفین توافق کتبی دیگری داشته باشند.' },
              { id: uid('li'), text: 'مالیات نقل‌وانتقال و سایر هزینه‌های قانونی انتقال سند مطابق قوانین و مقررات مربوط پرداخت خواهد شد.' },
              { id: uid('li'), text: 'هزینه‌های تنظیم سند رسمی و سایر هزینه‌های انتقال مطابق توافق طرفین به شرح زیر پرداخت می‌شود:' }
            ]
          },
          {
            id: uid('b'), type: 'fields', columns: 2, items: [
              { id: uid('f'), label: 'سهم فروشنده از هزینه‌ها', value: '' },
              { id: uid('f'), label: 'سهم خریدار از هزینه‌ها', value: '' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'ضمانت اجرا و خسارات قراردادی',
        body: [
          {
            id: uid('b'), type: 'list', style: 'num', items: [
              { id: uid('li'), text: 'در صورت امتناع غیرموجه فروشنده از انجام تعهدات قراردادی، خریدار حق مراجعه به مراجع قضایی صالح و درخواست الزام فروشنده به ایفای تعهدات و تنظیم سند رسمی را خواهد داشت.' },
              { id: uid('li'), text: 'در صورت امتناع غیرموجه خریدار از انجام تعهدات قراردادی، فروشنده حق پیگیری قانونی و مطالبه خسارات وارده را خواهد داشت.' },
              { id: uid('li'), text: 'وجه التزام قراردادی در صورت تخلف از تعهدات به شرح زیر تعیین می‌گردد:' }
            ]
          },
          {
            id: uid('b'), type: 'fields', columns: 1, amount: true, items: [
              { id: uid('f'), label: 'مبلغ', value: '', unit: 'ریال' },
              { id: uid('f'), label: 'نحوه و شرایط تعلق', value: '' }
            ]
          }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'خیارات قانونی',
        body: [
          { id: uid('b'), type: 'para', text: 'طرفین با آگاهی از آثار قانونی عقد بیع، در حدود مقررات قانون مدنی و با رعایت حقوق غیرقابل اسقاط، نسبت به اسقاط خیارات قانونی قابل اسقاط توافق می‌نمایند.' },
          { id: uid('b'), type: 'para', text: 'خیار تدلیس، حقوق ناشی از تخلف از شروط صریح قرارداد و حقوق قانونی مربوط به مستحق‌للغیر درآمدن مبیع، در حدود مقررات قانونی محفوظ خواهد بود.' }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'حل اختلاف',
        body: [
          { id: uid('b'), type: 'para', text: 'در صورت بروز اختلاف در تفسیر یا اجرای مفاد این قرارداد، طرفین ابتدا از طریق مذاکره و توافق اقدام خواهند نمود.' },
          { id: uid('b'), type: 'para', text: 'در صورت عدم حصول توافق، رسیدگی به اختلاف در صلاحیت مراجع قضایی صالح جمهوری اسلامی ایران خواهد بود.' }
        ]
      },
      {
        id: uid('sec'), type: 'material', number: null,
        title: 'نسخ قرارداد و اعتبار آن',
        body: [
          { id: uid('b'), type: 'para', text: 'این قرارداد در ۱۲ ماده و ............ تبصره، در ............ نسخه متحدالمتن و متحدالاعتبار تنظیم گردیده و تمامی صفحات آن پس از مطالعه و آگاهی از مفاد قرارداد به امضای طرفین می‌رسد.' },
          { id: uid('b'), type: 'para', text: 'هرگونه اصلاح، تغییر یا الحاق به مفاد قرارداد صرفاً با توافق کتبی و امضای طرفین معتبر خواهد بود.' }
        ]
      },
      { id: uid('sec'), type: 'signatures', title: (window.APP_CONFIG && window.APP_CONFIG.sigTitle) || 'اقرار و امضای طرفین', items: [] },
      { id: uid('sec'), type: 'people', title: 'مشخصات شهود', people: [] }
    ];
  }

  /* ---------- سازندگان بخش‌های تکمیلی ---------- */
  function extraSection(kind) {
    if (kind === 'forceMajeure') {
      return {
        id: uid('sec'), type: 'material', number: null,
        title: 'فورس ماژور (قوه قاهره)',
        body: [
          { id: uid('b'), type: 'para', text: 'در صورت بروز حوادث قهری و غیرقابل پیش‌بینی مانند زلزله، سیل، جنگ، اعتصاب سراسری، تصمیمات حاکمیتی یا هر امر خارج از اراده طرفین که اجرای تعهدات را غیرممکن یا به‌شدت دشوار نماید، طرف متأثر موظف است حداکثر تا ۱۰ روز کتباً طرف مقابل را مطلع سازد.' },
          { id: uid('b'), type: 'para', text: 'در صورت استمرار وضعیت فورس ماژور بیش از شش ماه، هر یک از طرفین حق دارد با توافق کتبی نسبت به تعدیل یا فسخ قرارداد اقدام نماید. مبالغ پرداخت‌شده در این صورت مطابق توافق طرفین مسترد یا تسویه خواهد شد.' }
        ]
      };
    }
    if (kind === 'confidentiality') {
      return {
        id: uid('sec'), type: 'material', number: null,
        title: 'محرمانگی و حفظ اطلاعات',
        body: [
          { id: uid('b'), type: 'para', text: 'طرفین متعهد می‌شوند کلیه اطلاعات، اسناد، مدارک ثبتی و هویتی که در جریان مذاکره و انعقاد این قرارداد در اختیار ایشان قرار می‌گیرد را محرمانه تلقی نموده و جز در راستای اجرای قرارداد، در اختیار اشخاص ثالث قرار ندهند؛ مگر با اجازه کتبی طرف مقابل یا الزام قانونی.' },
          { id: uid('b'), type: 'para', text: 'این تعهد پس از انحلال یا فسخ قرارداد نیز به مدت دو سال معتبر خواهد بود.' }
        ]
      };
    }
    if (kind === 'payments') {
      return {
        id: uid('sec'), type: 'material', number: null,
        title: 'جدول زمان‌بندی پرداخت‌ها',
        body: [
          { id: uid('b'), type: 'para', text: 'در صورت توافق طرفین بر پرداخت اقساطی، جدول زیر مبنای پرداخت و تسویه خواهد بود:' },
          {
            id: uid('b'), type: 'table',
            headers: ['ردیف', 'شرح قسط', 'مبلغ (ریال)', 'مهلت پرداخت'],
            rows: [
              ['۱', 'پیش‌پرداخت هنگام امضا', '............................', '............................'],
              ['۲', 'قسط دوم', '............................', '............................'],
              ['۳', 'قسط سوم / تسویه', '............................', '............................']
            ]
          },
          { id: uid('b'), type: 'note', label: 'تبصره', text: 'تأخیر در پرداخت هر قسط بیش از ۱۰ روز موجب تعلق وجه التزام موضوع ماده ۹ خواهد بود.' }
        ]
      };
    }
    if (kind === 'handover') {
      return {
        id: uid('sec'), type: 'material', number: null,
        title: 'صورت‌جلسه تحویل و بازدید ملک',
        body: [
          { id: uid('b'), type: 'para', text: 'طرفین موافقت نمودند پیش از تنظیم سند رسمی، از ملک بازدید مشترک به عمل آورده و وضعیت موجود، حدود، مستحدثات، انشعابات و تصرفات را در صورت‌جلسه‌ای کتبی به شرح زیر ثبت نمایند:' },
          {
            id: uid('b'), type: 'fields', columns: 2, items: [
              { id: uid('f'), label: 'تاریخ بازدید', value: '' },
              { id: uid('f'), label: 'ساعت', value: '' },
              { id: uid('f'), label: 'انشعابات (آب/برق/گاز)', value: '' },
              { id: uid('f'), label: 'مستحدثات ملک', value: '' }
            ]
          },
          { id: uid('b'), type: 'note', label: 'تبصره', text: 'صورت‌جلسه تحویل ضمیمه این قرارداد بوده و دارای اعتبار قانونی برابر با آن است.' }
        ]
      };
    }
    return null;
  }

  /* ---------- ساخت بخش‌های امضا و شهود ---------- */
  function signaturesSection(opts) {
    const o = opts || {};
    return {
      id: uid('sec'), type: 'signatures', title: (window.APP_CONFIG && window.APP_CONFIG.sigTitle) || 'اقرار و امضای طرفین',
      items: [
        {
          id: uid('sig'), title: 'اقرار و امضای فروشنده',
          intro: 'اینجانب حسینعلی رمضانی، فروشنده موضوع این قرارداد، ضمن تأیید مفاد آن، اقرار می‌نمایم که معامله با قصد و رضایت کامل انجام شده و ثمن معامله را مطابق ماده ۳ دریافت کرده‌ام.',
          fields: [
            { id: uid('f'), label: 'نام و نام خانوادگی', value: 'حسینعلی رمضانی' },
            { id: uid('f'), label: 'امضا و اثر انگشت', type: 'sign' },
            { id: uid('f'), label: 'تاریخ', type: 'date', value: '' }
          ]
        },
        {
          id: uid('sig'), title: 'اقرار و امضای خریدار',
          intro: 'اینجانب محسن رمضانی، خریدار موضوع این قرارداد، ضمن تأیید مفاد آن، اقرار می‌نمایم که مورد معامله و شرایط قرارداد را مطالعه و قبول نموده‌ام.',
          fields: [
            { id: uid('f'), label: 'نام و نام خانوادگی', value: 'محسن رمضانی' },
            { id: uid('f'), label: 'امضا و اثر انگشت', type: 'sign' },
            { id: uid('f'), label: 'تاریخ', type: 'date', value: '' }
          ]
        }
      ]
    };
  }

  function peopleSection(opts) {
    const o = opts || {};
    const made = (title) => ({
      id: uid('p'), title,
      fields: [
        { id: uid('f'), label: 'نام و نام خانوادگی', value: '' },
        { id: uid('f'), label: 'نام پدر', value: '' },
        { id: uid('f'), label: 'شماره ملی', value: '' },
        { id: uid('f'), label: 'امضا و اثر انگشت', type: 'sign' }
      ]
    });
    return {
      id: uid('sec'), type: 'people', title: 'مشخصات شهود',
      people: [made('شاهد اول'), made('شاهد دوم')]
    };
  }

  /* ---------- قالب‌های حرفه‌ای ---------- */
  function freshSections(mutator) {
    const secs = baseSections();
    secs[secs.length - 2] = signaturesSection();
    secs[secs.length - 1] = peopleSection();
    if (mutator) mutator(secs);
    return secs;
  }

  const TEMPLATES = [
    {
      id: 'classic', name: 'رسمی کلاسیک', theme: 'classic', tag: 'مجلسی و رسمی',
      desc: 'تیتر با کادر و خط تزئینی، فونت نسخ، مناسب ارائه در دادگاه و دفترخانه.',
      meta: { fontFamily: 'naskh', fontSize: 12, lineHeight: 2, titleSize: 21, headingSize: 14, showToc: false, logoAlign: 'center', logoSize: 78, backline: '', watermark: '' },
      build: () => freshSections()
    },
    {
      id: 'judicial', name: 'قضایی نوین', theme: 'judicial', tag: 'پیشنهاد ویژه',
      desc: 'سربرگ با نشان قوه قضاییه، نوار سبز و طلایی، شماره مواد به‌صورت نشانگر، فهرست خودکار مواد.',
      meta: { fontFamily: 'vazirmatn', fontSize: 12, lineHeight: 1.95, titleSize: 20, headingSize: 14, showToc: true, logoAlign: 'right', logoSize: 72, watermark: '' },
      build: () => {
        const s = freshSections((arr) => {
          arr.splice(arr.length - 2, 0, extraSection('forceMajeure'));
          arr.splice(arr.length - 2, 0, extraSection('handover'));
        });
        return s;
      }
    },
    {
      id: 'luxury', name: 'لوکس طلایی', theme: 'luxury', tag: 'چاپ نفیس',
      desc: 'قاب تزئینی طلایی، ترکیب سرمه‌ای و طلایی، تیترهای نمایشی؛ مناسب نسخه‌های نفیس و هدیه.',
      meta: { fontFamily: 'samim', fontSize: 12, lineHeight: 2, titleSize: 22, headingSize: 15, showToc: true, logoAlign: 'center', logoSize: 86, watermark: '' },
      build: () => freshSections((arr) => {
        arr.splice(arr.length - 2, 0, extraSection('confidentiality'));
      })
    },
    {
      id: 'modern', name: 'حقوقی مدرن', theme: 'modern', tag: 'امروزی',
      desc: 'سرفصل‌های رنگی، فواصل هوایی، بلوک‌های تبصره با نوار کناری؛ خوانایی بالا در موبایل و چاپ.',
      meta: { fontFamily: 'vazirmatn', fontSize: 12, lineHeight: 1.9, titleSize: 20, headingSize: 14, showToc: true, logoAlign: 'right', logoSize: 68, watermark: '' },
      build: () => freshSections((arr) => {
        arr.splice(arr.length - 2, 0, extraSection('payments'));
      })
    },
    {
      id: 'minimal', name: 'مینیمال حقوقی', theme: 'minimal', tag: 'ساده و شیک',
      desc: 'بدون رنگ اضافی، خطوط مویی و فضای سفید فراوان؛ چاپ اقتصادی و خوانایی عالی.',
      meta: { fontFamily: 'shabnam', fontSize: 11.5, lineHeight: 2.05, titleSize: 20, headingSize: 13.5, showToc: false, logoAlign: 'center', logoSize: 66, watermark: '' },
      build: () => freshSections()
    },
    {
      id: 'office', name: 'اداری کاربنی', theme: 'office', tag: 'مناسب آرشیو',
      desc: 'چیدمان فشرده و جدول‌محور با سربرگ آبی‌خاکستری؛ مناسب بایگانی و رونوشت اداری.',
      meta: { fontFamily: 'sahel', fontSize: 11.5, lineHeight: 1.8, titleSize: 19, headingSize: 13.5, showToc: false, logoAlign: 'right', logoSize: 64, watermark: '' },
      build: () => freshSections((arr) => {
        arr.splice(arr.length - 2, 0, extraSection('payments'));
      })
    }
  ];

  const DEFAULT_META = {
    template: 'judicial',
    theme: 'judicial',
    title: 'مبایعه‌نامه خرید و فروش زمین',
    subtitle: '',
    showBasmala: true,
    basmala: 'بسمه تعالی',
    basmalaSize: 1.45,
    showRegRow: false,
    docNo: '',
    docDate: '',
    preamble: 'این قرارداد با استناد به ماده ۱۰ و مواد ۱۹۰، ۲۱۹، ۲۲۰، ۲۲۱، ۲۲۳ و ۳۳۸ به بعد قانون مدنی جمهوری اسلامی ایران و با رعایت قوانین و مقررات مربوط به معاملات اموال غیرمنقول، با قصد و رضایت کامل طرفین منعقد می‌گردد.',
    showLogo: true,
    logo: 'src/assets/logo-full.png',
    logoSize: 72,
    logoAlign: 'right',
    orgLine: 'قوه قضائیه جمهوری اسلامی ایران',
    showOrgLine: true,
    fontFamily: 'vazirmatn',
    fontSize: 12,
    lineHeight: 1.95,
    paraGap: 1,
    secGap: 1,
    titleSize: 20,
    headingSize: 14,
    textAlign: 'justify',
    letterSpacing: 0,
    showPageNumbers: true,
    showFooterRule: true,
    footerText: '',
    headerText: '',
    watermark: '',
    watermarkOpacity: 0.1,
    showToc: true,
    tocTitle: 'فهرست مواد قرارداد',
    showCover: false,
    copies: 3,
    paper: 'A4',
    margins: 'normal',
    accent: ''
  };

  function createDoc(templateId) {
    const t = TEMPLATES.find((x) => x.id === templateId) || TEMPLATES[1];
    const meta = Object.assign({}, DEFAULT_META, t.meta, { template: t.id, theme: t.theme });
    return {
      version: 1,
      meta,
      sections: t.build()
    };
  }

  window.APP_DATA = {
    uid, baseSections, createDoc, TEMPLATES, DEFAULT_META,
    extraSection, signaturesSection, peopleSection
  };
})();

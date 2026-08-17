(function () {
    'use strict';

    // 1. تفعيل الوضع المظلم وحفظ التفضيل في localStorage
    const initDarkMode = () => {
        const toggle = document.getElementById('darkmodeToggle');
        if (!toggle) return;
        const root = document.documentElement;
        const saved = localStorage.getItem('theme');
        if (saved === 'dark') {
            root.setAttribute('data-theme', 'dark');
            toggle.innerHTML = '☀️';
        }
        toggle.addEventListener('click', () => {
            const isDark = root.getAttribute('data-theme') === 'dark';
            if (isDark) {
                root.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                toggle.innerHTML = '🌙';
            } else {
                root.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                toggle.innerHTML = '☀️';
            }
        });
    };

    // 2. تفعيل الرابط النشط في شريط التنقل
    const setActiveNavLink = () => {
        const current = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('nav ul li a').forEach(link => {
            if (link.getAttribute('href') === current) link.classList.add('active');
        });
    };

    // 3. زر الرجوع للأعلى
    const initScrollTop = () => {
        if (document.querySelector('.scroll-top-btn')) return;
        const btn = document.createElement('button');
        btn.className = 'scroll-top-btn';
        btn.innerHTML = '⬆️';
        btn.style.cssText = `
            position: fixed; bottom: 30px; right: 20px; width: 50px; height: 50px;
            border-radius: 50%; background: linear-gradient(135deg, var(--primary, #1e3a8a), var(--secondary, #0d9488));
            color: white; border: none; cursor: pointer; font-size: 1.5rem; display: none;
            z-index: 999; box-shadow: 0 4px 15px rgba(0,0,0,0.2); transition: all 0.3s;
            align-items: center; justify-content: center;
        `;
        btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
        btn.addEventListener('mouseenter', () => btn.style.transform = 'translateY(-3px)');
        btn.addEventListener('mouseleave', () => btn.style.transform = 'translateY(0)');
        document.body.appendChild(btn);
        window.addEventListener('scroll', () => {
            btn.style.display = window.scrollY > 300 ? 'flex' : 'none';
        });
    };

    // 4. دالة عرض الإشعارات المنبثقة (toast)
    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // إضافة أنماط الإشعارات
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            .toast { position: fixed; bottom: 80px; right: 20px; padding: 12px 24px; border-radius: 12px; font-weight: bold; z-index: 9999; animation: slideIn 0.3s ease; }
            .toast-success { background-color: #10b981; color: white; }
            .toast-error { background-color: #ef4444; color: white; }
            @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
            @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
        `;
        document.head.appendChild(style);
    }

    // 5. عرض خطأ أسفل الحقل
    const showFieldError = (input, message) => {
        const group = input.closest('.form-group');
        if (group) {
            let err = group.querySelector('.error');
            if (!err) {
                err = document.createElement('small');
                err.className = 'error';
                group.appendChild(err);
            }
            err.textContent = message;
            err.style.cssText = 'color: #ef4444; font-size: 0.75rem; display: block;';
        }
        input.style.borderColor = '#ef4444';
        input.addEventListener('input', () => input.style.borderColor = '#e2e8f0', { once: true });
    };

    // 6. إنشاء Captcha عشوائي
    let currentCaptcha = '';

    const generateCaptcha = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
        let captcha = '';
        for (let i = 0; i < 6; i++) {
            captcha += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        currentCaptcha = captcha;

        const captchaElements = document.querySelectorAll('.captcha-code');
        captchaElements.forEach(el => {
            if (el) el.textContent = captcha;
        });
        return captcha;
    };

    const initCaptcha = () => {
        generateCaptcha();
        document.querySelectorAll('.captcha-refresh').forEach(btn => {
            btn.addEventListener('click', () => generateCaptcha());
        });
    };

    const verifyCaptcha = (inputValue) => {
        return inputValue === currentCaptcha;
    };

    // 7. نموذج التسجيل (بدون جدول الطلاب المسجلين)
    const initRegistration = () => {
        const form = document.getElementById('registerForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const fields = {
                name: document.getElementById('name'),
                email: document.getElementById('email'),
                phone: document.getElementById('phone'),
                department: document.getElementById('department'),
                password: document.getElementById('password'),
                confirmPassword: document.getElementById('confirmPassword')
            };

            document.querySelectorAll('.error').forEach(el => el.textContent = '');
            let isValid = true;

            if (!fields.name.value.trim() || fields.name.value.trim().length < 3) {
                showFieldError(fields.name, 'الاسم مطلوب (3 أحرف على الأقل)');
                isValid = false;
            }
            if (!fields.email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value)) {
                showFieldError(fields.email, 'البريد الإلكتروني غير صحيح');
                isValid = false;
            }
            if (!fields.phone.value.trim() || !/^01[0-9]{9}$/.test(fields.phone.value)) {
                showFieldError(fields.phone, 'رقم الهاتف يجب أن يكون 11 رقم ويبدأ بـ 01');
                isValid = false;
            }
            if (!fields.department.value) {
                showFieldError(fields.department, 'يرجى اختيار التخصص');
                isValid = false;
            }
            if (!fields.password.value || fields.password.value.length < 6) {
                showFieldError(fields.password, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
                isValid = false;
            }
            if (fields.password.value !== fields.confirmPassword.value) {
                showFieldError(fields.confirmPassword, 'كلمة المرور غير متطابقة');
                isValid = false;
            }

            if (isValid) {
                // حفظ بيانات الطالب في localStorage (للاستخدام المستقبلي)
                const students = JSON.parse(localStorage.getItem('students') || '[]');
                students.push({
                    name: fields.name.value.trim(),
                    email: fields.email.value.trim(),
                    phone: fields.phone.value.trim(),
                    department: fields.department.value,
                    password: fields.password.value,
                    registeredAt: new Date().toISOString()
                });
                localStorage.setItem('students', JSON.stringify(students));
                
                showToast('✓ تم تسجيل بياناتك بنجاح! سيتم التواصل معك قريباً.', 'success');
                form.reset();
            }
        });
    };

    // 8. نموذج الاتصال + Captcha
    const initContactForm = () => {
        const form = document.querySelector('.contact-form');
        if (!form) return;

        // إضافة Captcha للنموذج إذا لم تكن موجودة
        let captchaContainer = form.querySelector('.captcha-container');
        if (!captchaContainer && form.querySelector('textarea')) {
            captchaContainer = document.createElement('div');
            captchaContainer.className = 'captcha-container';
            captchaContainer.innerHTML = `
                <div class="captcha-code"></div>
                <input type="text" class="captcha-input" placeholder="أدخل الرمز المرئي" required>
                <button type="button" class="captcha-refresh"><i class="fa-solid fa-rotate-right"></i> تحديث</button>
            `;
            const textarea = form.querySelector('textarea');
            if (textarea && textarea.parentNode) {
                textarea.parentNode.insertBefore(captchaContainer, textarea.nextSibling);
            }
            initCaptcha();
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = form.querySelectorAll('input:not(.captcha-input), textarea');
            let isValid = true;

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    input.style.borderColor = '#ef4444';
                    isValid = false;
                } else {
                    input.style.borderColor = '#e2e8f0';
                }
            });

            const email = form.querySelector('input[type="email"]');
            if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
                email.style.borderColor = '#ef4444';
                isValid = false;
            }

            // التحقق من Captcha
            const captchaInput = form.querySelector('.captcha-input');
            if (captchaInput && !verifyCaptcha(captchaInput.value)) {
                showToast('❌ رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى', 'error');
                generateCaptcha();
                captchaInput.value = '';
                isValid = false;
            }

            if (isValid) {
                showToast('✓ تم إرسال رسالتك بنجاح! سنرد عليك قريباً.', 'success');
                form.reset();
                generateCaptcha();
                if (captchaInput) captchaInput.value = '';
            } else {
                showToast('⚠️ يرجى ملء جميع الحقول المطلوبة بشكل صحيح', 'error');
            }
        });

        form.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('input', () => input.style.borderColor = '#e2e8f0');
        });
    };

    // 9. صفحة الأسئلة الشائعة
    const initFaq = () => {
        if (!document.querySelector('.faq-list')) return;

        document.querySelectorAll('.faq-item').forEach(item => {
            const q = item.querySelector('.faq-question');
            if (q) q.addEventListener('click', () => item.classList.toggle('active'));
        });

        if (window.location.hash) {
            const idx = parseInt(window.location.hash.replace('#question-', '')) - 1;
            const items = document.querySelectorAll('.faq-item');
            if (items[idx] && !isNaN(idx)) {
                items[idx].classList.add('active');
                items[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        const searchInput = document.getElementById('faqSearch');
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                const term = this.value.toLowerCase().trim();
                document.querySelectorAll('.faq-item').forEach(item => {
                    const qText = item.querySelector('.faq-question span')?.innerText.toLowerCase() || '';
                    const aText = item.querySelector('.faq-answer')?.innerText.toLowerCase() || '';
                    item.style.display = (term === '' || qText.includes(term) || aText.includes(term)) ? '' : 'none';
                });
                document.querySelectorAll('.faq-category').forEach(cat => {
                    const visible = cat.querySelectorAll('.faq-item[style=""]').length;
                    cat.style.display = (visible === 0 && term !== '') ? 'none' : '';
                });
            });
        }

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.faq-category').forEach(cat => {
                    cat.style.display = (filter === 'all' || cat.getAttribute('data-category') === filter) ? '' : 'none';
                });
                if (searchInput) searchInput.value = '';
            });
        });
    };

    // 10. اختبار القدرات (تحميل الأسئلة من ملف خارجي)
    let globalQuestions = [];

    const loadQuestionsFromFile = async () => {
        try {
            const response = await fetch('questions.txt');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const text = await response.text();
            const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
            const loadedQuestions = [];

            for (const line of lines) {
                const parts = line.split('|');
                if (parts.length === 3) {
                    loadedQuestions.push({
                        text: parts[0].trim(),
                        category: parts[1].trim(),
                        weight: parseInt(parts[2].trim(), 10)
                    });
                }
            }

            if (loadedQuestions.length === 0) {
                throw new Error('لم يتم العثور على أسئلة صالحة في الملف.');
            }

            return loadedQuestions.slice(0, 40);
        } catch (error) {
            console.error('خطأ في تحميل الأسئلة:', error);
            showToast('حدث خطأ في تحميل أسئلة الاختبار. يرجى تحديث الصفحة.', 'error');
            return getDefaultQuestions();
        }
    };

    const getDefaultQuestions = () => {
        return [
            { text: "هل تستمتع بفكرة صنع آلات تفكر وتتعلم مثل البشر؟", category: "ai", weight: 2 },
            { text: "هل تحب دراسة كيفية محاكاة العقل البشري باستخدام الخوارزميات؟", category: "ai", weight: 2 },
            { text: "هل تستمتع بكتابة الأكواد البرمجية وحل المشكلات؟", category: "cs", weight: 2 },
            { text: "هل تحب تصميم وتطوير التطبيقات والبرامج؟", category: "cs", weight: 2 },
            { text: "هل تستمتع بتحليل الأرقام والبيانات واستخراج الأنماط؟", category: "data", weight: 2 },
            { text: "هل تحب الإحصاء وتحليل الاحتمالات؟", category: "data", weight: 2 },
            { text: "هل تستمتع بدراسة كيفية حماية الأنظمة من الاختراقات؟", category: "cyber", weight: 2 },
            { text: "هل تحب تعلم كيف يفكر المخترقون وكيفية صد هجماتهم؟", category: "cyber", weight: 2 }
        ];
    };

    const initAptitudeTest = async () => {
        const examSection = document.getElementById('examSection');
        if (!examSection) return;

        const questionTextEl = document.getElementById('questionText');
        if (questionTextEl) {
            questionTextEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تحميل الأسئلة...';
        }

        globalQuestions = await loadQuestionsFromFile();

        const specialties = {
            ai: { name: "الذكاء الاصطناعي", icon: "fa-brain", color: "#8b5cf6", description: "تطوير أنظمة ذكية قادرة على التعلم واتخاذ القرارات" },
            cs: { name: "علوم الحاسب", icon: "fa-code", color: "#3b82f6", description: "برمجة التطبيقات والمواقع وحل المشكلات البرمجية" },
            data: { name: "علوم البيانات", icon: "fa-chart-line", color: "#10b981", description: "تحليل البيانات واستخراج المعرفة لدعم القرارات" },
            cyber: { name: "الأمن السيبراني", icon: "fa-shield-halved", color: "#ef4444", description: "حماية الأنظمة والبيانات من الهجمات الإلكترونية" }
        };

        let userAnswers = new Array(globalQuestions.length).fill(null);
        let currentIndex = 0;

        const totalQEl = document.getElementById('totalQ');
        if (totalQEl) {
            totalQEl.textContent = globalQuestions.length;
        }

        const renderQuestion = () => {
            if (globalQuestions.length === 0) return;
            const q = globalQuestions[currentIndex];
            const qEl = document.getElementById('questionText');
            const numEl = document.getElementById('currentQNumber');
            const prog = document.getElementById('progressFill');
            if (qEl) qEl.innerHTML = `<i class="fa-regular fa-circle-question"></i> ${q.text}`;
            if (numEl) numEl.textContent = currentIndex + 1;
            if (prog) prog.style.width = `${((currentIndex + 1) / globalQuestions.length) * 100}%`;

            const opts = document.getElementById('optionsContainer');
            if (opts) {
                opts.innerHTML = '';
                const values = [
                    { value: 3, label: 'أوافق بشدة', icon: 'fa-face-smile' },
                    { value: 2, label: 'أوافق', icon: 'fa-face-smile' },
                    { value: 1, label: 'محايد', icon: 'fa-face-meh' },
                    { value: 0, label: 'لا أوافق', icon: 'fa-face-frown' },
                    { value: -1, label: 'لا أوافق بشدة', icon: 'fa-face-angry' }
                ];
                values.forEach(opt => {
                    const div = document.createElement('div');
                    div.className = 'option';
                    if (userAnswers[currentIndex] === opt.value) div.classList.add('selected');
                    div.innerHTML = `<input type="radio" name="question" value="${opt.value}" id="opt_${opt.value}"><label for="opt_${opt.value}"><i class="fa-regular ${opt.icon}"></i> ${opt.label}</label>`;
                    const radio = div.querySelector('input');
                    radio.addEventListener('change', (e) => {
                        userAnswers[currentIndex] = parseInt(e.target.value);
                        document.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
                        div.classList.add('selected');
                    });
                    if (userAnswers[currentIndex] === opt.value) radio.checked = true;
                    opts.appendChild(div);
                });
            }

            const prev = document.getElementById('prevBtn');
            const next = document.getElementById('nextBtn');
            if (prev) prev.style.display = currentIndex === 0 ? 'none' : 'block';
            if (next) next.innerHTML = currentIndex === globalQuestions.length - 1 ? 'إنهاء الاختبار <i class="fa-solid fa-check"></i>' : 'التالي <i class="fa-solid fa-arrow-left"></i>';
        };

        const calculateResults = () => {
            const scores = { ai: 0, cs: 0, data: 0, cyber: 0 };
            const maxScores = { ai: 0, cs: 0, data: 0, cyber: 0 };
            globalQuestions.forEach((q, i) => {
                const ans = userAnswers[i];
                const w = q.weight;
                if (ans !== null) scores[q.category] += (ans + 1) * w;
                maxScores[q.category] += 4 * w;
            });
            const perc = {};
            for (let cat in scores) perc[cat] = maxScores[cat] > 0 ? Math.round((scores[cat] / maxScores[cat]) * 100) : 0;
            const sorted = Object.entries(perc).map(([k, v]) => ({ key: k, name: specialties[k].name, percentage: v, icon: specialties[k].icon, color: specialties[k].color, description: specialties[k].description })).sort((a, b) => b.percentage - a.percentage);
            return { percentages: perc, sortedSpecialties: sorted };
        };

        const getColorRGB = (color) => {
            const map = { "#8b5cf6": "139,92,246", "#3b82f6": "59,130,246", "#10b981": "16,185,129", "#ef4444": "239,68,68" };
            return map[color] || "59,130,246";
        };

        const drawChart = (percentages) => {
            const canvas = document.getElementById('scoreChart');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const w = 150, h = 150;
            canvas.width = w; canvas.height = h;
            const cx = w / 2, cy = h / 2, r = 65;
            const avg = (percentages.ai + percentages.cs + percentages.data + percentages.cyber) / 4;
            ctx.clearRect(0, 0, w, h);
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, 2 * Math.PI);
            ctx.fillStyle = '#e2e8f0';
            ctx.fill();
            const angle = (avg / 100) * 2 * Math.PI;
            ctx.beginPath();
            ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + angle);
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#1e3a8a';
            ctx.fill();
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--dark').trim() || '#0f172a';
            ctx.font = 'bold 24px Cairo';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${Math.round(avg)}%`, cx, cy);
            ctx.font = '12px Cairo';
            ctx.fillStyle = '#64748b';
            ctx.fillText('التطابق الكلي', cx, cy + 30);
        };

        const saveTestResult = (result) => {
            const testResults = JSON.parse(localStorage.getItem('testResults') || '[]');
            testResults.push({
                date: new Date().toISOString(),
                result: result
            });
            localStorage.setItem('testResults', JSON.stringify(testResults));
        };

        const showResults = () => {
            const unanswered = userAnswers.filter(a => a === null).length;
            if (unanswered > 0) {
                showToast(`⚠️ لم تقم بالإجابة على ${unanswered} سؤال. يرجى إكمال جميع الأسئلة قبل عرض النتيجة.`, 'error');
                return false;
            }
            const { percentages, sortedSpecialties } = calculateResults();
            saveTestResult(sortedSpecialties);

            document.getElementById('examSection').classList.add('hidden');
            document.getElementById('resultsSection').classList.remove('hidden');
            drawChart(percentages);

            const rankContainer = document.getElementById('specialtyRank');
            if (rankContainer) {
                rankContainer.innerHTML = '';
                sortedSpecialties.forEach((spec, idx) => {
                    const item = document.createElement('div');
                    item.className = 'rank-item';
                    item.innerHTML = `<div class="rank-number ${idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : ''}">${idx + 1}</div>
                        <div class="rank-info"><div class="rank-title"><i class="fa-solid ${spec.icon}"></i> ${spec.name}</div><div class="rank-description">${spec.description}</div></div>
                        <div class="rank-score">${spec.percentage}%</div>`;
                    rankContainer.appendChild(item);
                });
                const top = sortedSpecialties[0];
                const rec = document.createElement('div');
                rec.className = 'recommendation-box';
                rec.style.cssText = `background: rgba(${getColorRGB(top.color)}, 0.1); border-radius: 1rem; text-align: center; padding: 1rem; margin-top: 1rem;`;
                rec.innerHTML = `<i class="fa-solid fa-star" style="color:#fbbf24;"></i> <strong>التخصص الأكثر توافقاً مع قدراتك:</strong> <span style="color:${top.color};font-size:1.2rem;font-weight:bold;">${top.name}</span><br><small>بنسبة تطابق ${top.percentage}%</small><br><br><a href="registration.html" class="register-link" style="display:inline-block; margin-top:0.5rem;">سجل الآن في هذا التخصص</a>`;
                rankContainer.appendChild(rec);
            }
            showToast('✓ تم حفظ نتيجة الاختبار بنجاح! يمكنك الآن التسجيل.', 'success');
            return true;
        };

        const restartExam = () => {
            userAnswers.fill(null);
            currentIndex = 0;
            renderQuestion();
            document.getElementById('examSection').classList.remove('hidden');
            document.getElementById('resultsSection').classList.add('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const validateCurrent = () => {
            if (userAnswers[currentIndex] === null) {
                showToast('يرجى الإجابة على السؤال الحالي أولاً', 'error');
                return false;
            }
            return true;
        };

        renderQuestion();
        document.getElementById('nextBtn')?.addEventListener('click', () => {
            if (currentIndex === globalQuestions.length - 1) {
                if (validateCurrent()) showResults();
            } else {
                if (validateCurrent()) {
                    currentIndex++;
                    renderQuestion();
                }
            }
        });
        document.getElementById('prevBtn')?.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                renderQuestion();
            }
        });
        document.getElementById('restartBtn')?.addEventListener('click', restartExam);
    };

    // 11. روابط التواصل الاجتماعي
    const initSocialLinks = () => {
        const urls = {
            'fa-facebook-f': 'https://www.facebook.com/',
            'fa-twitter': 'https://twitter.com/',
            'fa-instagram': 'https://www.instagram.com/',
            'fa-linkedin-in': 'https://www.linkedin.com/'
        };
        document.querySelectorAll('.social-links a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const icon = link.querySelector('i');
                if (icon) {
                    for (const [cls, url] of Object.entries(urls)) {
                        if (icon.classList.contains(cls)) {
                            window.open(url, '_blank');
                            break;
                        }
                    }
                }
            });
        });
    };

    // 12. تفعيل قائمة الهامبرجر
    const initHamburgerMenu = () => {
        const header = document.querySelector('.header-section');
        if (!header) return;

        let hamburger = document.querySelector('.hamburger');
        if (!hamburger) {
            hamburger = document.createElement('button');
            hamburger.className = 'hamburger';
            hamburger.setAttribute('aria-label', 'القائمة');
            hamburger.innerHTML = '<span></span><span></span><span></span>';

            const nav = header.querySelector('nav');
            if (nav) {
                header.insertBefore(hamburger, nav);
            } else {
                header.appendChild(hamburger);
            }
        }

        let navMenu = document.querySelector('.nav-menu');
        if (!navMenu) {
            const originalNav = header.querySelector('nav');
            if (originalNav) {
                navMenu = document.createElement('div');
                navMenu.className = 'nav-menu';
                navMenu.innerHTML = originalNav.innerHTML;

                const navLinks = navMenu.querySelectorAll('a');
                navLinks.forEach(link => {
                    link.addEventListener('click', () => {
                        closeMenu();
                    });
                });

                document.body.appendChild(navMenu);
            }
        }

        let overlay = document.querySelector('.menu-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'menu-overlay';
            document.body.appendChild(overlay);
        }

        const openMenu = () => {
            hamburger.classList.add('active');
            navMenu.classList.add('show');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        const closeMenu = () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('show');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        };

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (hamburger.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        overlay.addEventListener('click', closeMenu);

        window.addEventListener('resize', () => {
            if (window.innerWidth > 992 && navMenu.classList.contains('show')) {
                closeMenu();
            }
        });
    };

    // ==================== Dashboard Logic ====================
    const STUDENT_RECORDS = {
        "20240001": {
            name: "زينب محمود الوكيل",
            email: "ZainabMahmoud@azhar.edu.eg",
            major: "الذكاء الاصطناعي",
            password: "student123",
            totalGPA: 3.75,
            semesterGPA: 3.85,
            gradeEstimate: "امتياز",
            completedHours: 92,
            currentHours: 18,
            totalRequiredHours: 148,
            courses: [
                { code: "AI401", name: "التعلم العميق (Deep Learning)", hours: 3 },
                { code: "CS305", name: "هياكل البيانات المتقدمة", hours: 3 },
                { code: "CY201", name: "أمن الشبكات", hours: 3 },
                { code: "DS301", name: "تحليل البيانات الكبيرة", hours: 3 },
                { code: "AI350", name: "معالجة اللغة العربية", hours: 3 },
                { code: "UNIV101", name: "مهارات بحث (إجباري)", hours: 2 }
            ],
            exams: [
                { name: "تعلم الآلة", theoretical: "2025-06-10", theoreticalTime: "10:00 AM", practical: "2025-06-05", practicalTime: "12:00 PM", room: "Lab 401" },
                { name: "البرمجة الكائنية", theoretical: "2025-06-12", theoreticalTime: "01:00 PM", practical: "2025-06-07", practicalTime: "10:00 AM", room: "Theory Hall B" },
                { name: "الخوارزميات", theoretical: "2025-06-15", theoreticalTime: "09:00 AM", practical: "2025-06-09", practicalTime: "02:00 PM", room: "Cyber Lab" },
                { name: "انظمة تشغيل", theoretical: "2025-06-18", theoreticalTime: "11:00 AM", practical: "2025-06-11", practicalTime: "11:00 AM", room: "DataLab" },
                { name: "الإدارة الذكية", theoretical: "2025-06-20", theoreticalTime: "01:00 PM", practical: "2025-06-13", practicalTime: "02:00 PM", room: "Hall A" },
                { name: "الاحصاءواحنمالات", theoretical: "2025-06-22", theoreticalTime: "01:00 PM", practical: "2025-06-15", practicalTime: "02:00 PM", room: "Hall Z" },
                { name: "التحليل الإحصائي", theoretical: "2025-06-24", theoreticalTime: "01:00 PM", practical: "2025-06-17", practicalTime: "02:00 PM", room: "Hall M" }
            ],
            materials: [
                { title: "شيت تعلم الآلة", icon: "fa-file-pdf", link: "#", color: "#ef4444" },
                { title: "مراجعة Data Structures", icon: "fa-file-word", link: "#", color: "#3b82f6" },
                { title: "ملخص أمن سيبراني", icon: "fa-file-alt", link: "#", color: "#10b981" },
                { title: "محاضرات الذكاء الاصطناعي", icon: "fa-video", link: "#", color: "#8b5cf6" }
            ]
        }
    };

    const loginOverlay = document.getElementById('loginOverlay');
    const dashboardContent = document.getElementById('dashboardContent');
    const loginForm = document.getElementById('studentLoginForm');
    const loginErrorSpan = document.getElementById('loginError');
    const logoutBtn = document.getElementById('logoutBtn');
    let currentStudentData = null;

    function renderStudentDashboard(data) {
        if (!data) return;

        document.getElementById('studentName').innerText = data.name;
        document.getElementById('studentId').innerText = localStorage.getItem('activeStudentId') || '20240001';
        document.getElementById('studentEmail').innerText = data.email;
        document.getElementById('studentMajor').innerText = data.major;

        document.getElementById('totalGPA').innerText = data.totalGPA.toFixed(2);
        document.getElementById('semesterGPA').innerText = data.semesterGPA.toFixed(2);
        document.getElementById('gradeEstimate').innerText = data.gradeEstimate;
        document.getElementById('completedHours').innerText = data.completedHours;
        document.getElementById('currentHours').innerText = data.currentHours;

        const remaining = data.totalRequiredHours - data.completedHours;
        document.getElementById('remainingHours').innerText = remaining > 0 ? remaining : 0;

        const tbody = document.getElementById('coursesTableBody');
        if (tbody) {
            tbody.innerHTML = '';
            data.courses.forEach(course => {
                const row = `<tr><td>${course.code}</td><td>${course.name}</td><td>${course.hours}</td></tr>`;
                tbody.insertAdjacentHTML('beforeend', row);
            });
        }

        const examContainer = document.getElementById('examList');
        if (examContainer) {
            examContainer.innerHTML = '';
            data.exams.forEach(exam => {
                const examDiv = document.createElement('div');
                examDiv.className = 'exam-row';
                examDiv.innerHTML = `
                    <span><strong>${exam.name}</strong></span>
                    <span>${exam.theoretical}</span>
                    <span>${exam.theoreticalTime}</span>
                    <span>${exam.practical}</span>
                    <span>${exam.practicalTime}</span>
                    <span>${exam.room}</span>
                `;
                examContainer.appendChild(examDiv);
            });
            if (data.exams.length === 0) examContainer.innerHTML = '<div class="exam-row">لا توجد امتحانات مسجلة لهذا الفصل</div>';
        }

        const materialsGrid = document.getElementById('materialsGrid');
        if (materialsGrid) {
            materialsGrid.innerHTML = '';
            data.materials.forEach(mat => {
                const card = document.createElement('a');
                card.href = mat.link;
                card.className = 'material-card';
                card.target = '_blank';
                card.style.borderRight = `4px solid ${mat.color}`;
                card.innerHTML = `<i class="fas ${mat.icon}" style="color:${mat.color}"></i><span>${mat.title}</span><i class="fas fa-arrow-left"></i>`;
                materialsGrid.appendChild(card);
            });
        }
    }

    function attemptLogin(studentId, password) {
        const student = STUDENT_RECORDS[studentId];
        if (student && student.password === password) {
            localStorage.setItem('isStudentLoggedIn', 'true');
            localStorage.setItem('activeStudentId', studentId);
            currentStudentData = student;

            loginOverlay.style.display = 'none';
            dashboardContent.style.display = 'block';
            renderStudentDashboard(student);
            return true;
        } else {
            loginErrorSpan.style.display = 'block';
            return false;
        }
    }

    function logout() {
        localStorage.removeItem('isStudentLoggedIn');
        localStorage.removeItem('activeStudentId');
        currentStudentData = null;
        dashboardContent.style.display = 'none';
        loginOverlay.style.display = 'flex';
        if (document.getElementById('loginId')) document.getElementById('loginId').value = '';
        if (document.getElementById('loginPassword')) document.getElementById('loginPassword').value = '';
        if (loginErrorSpan) loginErrorSpan.style.display = 'none';
    }

    function checkAuthStatus() {
        if (!loginOverlay || !dashboardContent) return;

        const isLogged = localStorage.getItem('isStudentLoggedIn');
        const savedId = localStorage.getItem('activeStudentId');
        if (isLogged === 'true' && savedId && STUDENT_RECORDS[savedId]) {
            currentStudentData = STUDENT_RECORDS[savedId];
            loginOverlay.style.display = 'none';
            dashboardContent.style.display = 'block';
            renderStudentDashboard(currentStudentData);
        } else {
            logout();
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('loginId').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            attemptLogin(id, password);
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // 13. تهيئة جميع الوظائف عند تحميل الصفحة
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initHamburgerMenu();
            checkAuthStatus();
            initDarkMode();
            setActiveNavLink();
            initScrollTop();
            initRegistration();
            initContactForm();
            initFaq();
            initAptitudeTest();
            initSocialLinks();
            initCaptcha();
        });
    } else {
        initHamburgerMenu();
        checkAuthStatus();
        initDarkMode();
        setActiveNavLink();
        initScrollTop();
        initRegistration();
        initContactForm();
        initFaq();
        initAptitudeTest();
        initSocialLinks();
        initCaptcha();
    }
})();
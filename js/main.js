/* ============================================
   ANDY'S LAND - 主交互脚本
   ============================================ */

// ============================================
// 1. 页面加载完成后初始化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initScrollAnimations();
    initSmoothScroll();
    initBackToTop();
    initFormHandler();
    initWechatHandler();
});

// ============================================
// 2. 背景粒子效果
// ============================================
function initParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        // 随机位置
        particle.style.left = Math.random() * 100 + '%';

        // 随机动画延迟
        particle.style.animationDelay = Math.random() * 15 + 's';

        // 随机动画时长
        particle.style.animationDuration = (10 + Math.random() * 10) + 's';

        // 随机颜色 (青色或紫色)
        const colors = ['#00d4ff', '#bf00ff', '#ff00a0'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];

        particlesContainer.appendChild(particle);
    }
}

// ============================================
// 3. 滚动动画 (AOS 替代方案)
// ============================================
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-aos]');

    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 添加延迟
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('aos-animate');
                }, parseInt(delay));
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
}

// ============================================
// 4. 平滑滚动
// ============================================
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');

            if (targetId === '#') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================
// 5. 返回顶部按钮
// ============================================
function initBackToTop() {
    const backToTopBtn = document.querySelector('.back-to-top');
    if (!backToTopBtn) return;

    // 显示/隐藏逻辑
    const toggleVisibility = () => {
        if (window.pageYOffset > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    };

    window.addEventListener('scroll', toggleVisibility);
    toggleVisibility(); // 初始检查
}

// ============================================
// 6. 表单处理
// ============================================
function initFormHandler() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;

        // 显示加载状态
        submitBtn.innerHTML = '<span>发送中...</span>';
        submitBtn.disabled = true;

        try {
            // 获取表单数据
            const formData = new FormData(form);

            // 如果使用的是 Formspree
            const formspreeEndpoint = form.action;

            if (formspreeEndpoint && !formspreeEndpoint.includes('your-form-id')) {
                const response = await fetch(formspreeEndpoint, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    showNotification('消息发送成功！我会尽快回复你。', 'success');
                    form.reset();
                } else {
                    throw new Error('发送失败');
                }
            } else {
                // 本地演示模式
                await simulateSubmit();
                showNotification('消息已记录！实际使用时请配置 Formspree。', 'info');
                form.reset();
            }
        } catch (error) {
            showNotification('发送失败，请稍后重试或直接发送邮件。', 'error');
        } finally {
            // 恢复按钮状态
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

// 模拟提交（用于演示）
function simulateSubmit() {
    return new Promise(resolve => {
        setTimeout(resolve, 1500);
    });
}

// ============================================
// 7. 通知提示
// ============================================
function showNotification(message, type = 'info') {
    // 移除已存在的通知
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // 添加样式
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '100px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '16px 24px',
        background: type === 'success' ? 'rgba(0, 212, 255, 0.9)' :
                   type === 'error' ? 'rgba(255, 0, 80, 0.9)' :
                   'rgba(191, 0, 255, 0.9)',
        color: '#fff',
        borderRadius: '50px',
        fontSize: '14px',
        zIndex: '1000',
        animation: 'fadeInUp 0.3s ease'
    });

    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from { opacity: 0; transform: translate(-50%, 20px); }
            to { opacity: 1; transform: translate(-50%, 0); }
        }
        @keyframes fadeOutDown {
            from { opacity: 1; transform: translate(-50%, 0); }
            to { opacity: 0; transform: translate(-50%, 20px); }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // 3秒后自动消失
    setTimeout(() => {
        notification.style.animation = 'fadeOutDown 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// 8. 滚动进度条 (可选)
// ============================================
function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 2px;
        background: linear-gradient(90deg, #00d4ff, #bf00ff);
        z-index: 1001;
        transition: width 0.1s;
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });
}

// 启用滚动进度条（可选）
// initScrollProgress();

// ============================================
// 9. 视觉特效：鼠标跟随光点
// ============================================
function initCursorGlow() {
    const cursor = document.createElement('div');
    cursor.className = 'cursor-glow';
    cursor.style.cssText = `
        position: fixed;
        width: 300px;
        height: 300px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(0, 212, 255, 0.1) 0%, transparent 70%);
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s;
    `;
    document.body.appendChild(cursor);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animate() {
        cursorX += (mouseX - cursorX) * 0.1;
        cursorY += (mouseY - cursorY) * 0.1;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animate);
    }
    animate();
}

// 启用鼠标光点（可选，桌面端体验更好）
// if (window.innerWidth > 768) {
//     initCursorGlow();
// }

// ============================================
// 10. 微信点击处理
// ============================================
function initWechatHandler() {
    const wechatLink = document.querySelector('.social-link.wechat');
    if (!wechatLink) return;

    let tooltipShown = false;

    wechatLink.addEventListener('click', (e) => {
        e.preventDefault();

        if (tooltipShown) return;

        const wechatId = wechatLink.dataset.wechat;

        // 创建提示框
        const tooltip = document.createElement('div');
        tooltip.className = 'wechat-tooltip';
        tooltip.innerHTML = `
            <div class="tooltip-content">
                <p>微信号：<strong>${wechatId}</strong></p>
                <button class="copy-btn">复制</button>
            </div>
        `;

        // 添加样式
        tooltip.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(15, 15, 42, 0.95);
            border: 1px solid rgba(0, 212, 255, 0.3);
            border-radius: 12px;
            padding: 20px 24px;
            z-index: 1000;
            text-align: center;
            box-shadow: 0 0 30px rgba(0, 212, 255, 0.2);
        `;

        const content = tooltip.querySelector('.tooltip-content');
        content.style.cssText = `
            color: #fff;
            font-size: 16px;
            margin-bottom: 12px;
        `;

        const copyBtn = tooltip.querySelector('.copy-btn');
        copyBtn.style.cssText = `
            background: linear-gradient(135deg, #00d4ff, #bf00ff);
            border: none;
            padding: 8px 20px;
            border-radius: 20px;
            color: #fff;
            font-size: 14px;
            cursor: pointer;
            margin-top: 12px;
        `;

        // 复制功能
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(wechatId);
                copyBtn.textContent = '已复制！';
                setTimeout(() => {
                    tooltip.remove();
                    tooltipShown = false;
                }, 1000);
            } catch (err) {
                copyBtn.textContent = '复制失败';
            }
        });

        document.body.appendChild(tooltip);
        tooltipShown = true;

        // 点击外部关闭
        const closeTooltip = (e) => {
            if (!tooltip.contains(e.target)) {
                tooltip.remove();
                tooltipShown = false;
                document.removeEventListener('click', closeTooltip);
            }
        };
        setTimeout(() => document.addEventListener('click', closeTooltip), 100);
    });
}

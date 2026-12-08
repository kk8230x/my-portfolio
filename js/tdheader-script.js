  // 공통 헤더: tennis-date-header.html을 불러와 <div id="site-header" data-active="..."> 자리에 끼워 넣음
  (function () {
    var slot = document.getElementById('site-header');
    if (!slot) return;
    var active = slot.getAttribute('data-active');
    var here = location.pathname.split('/').pop();

    fetch('tennis-date-header.html')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        slot.outerHTML = html;
        var header = document.querySelector('header.top');

        // 현재 메뉴 강조
        var on = active && header.querySelector('[data-key="' + active + '"]');
        if (on) on.classList.add('on');

        // 같은 페이지 링크는 #앵커로 바꿔서 새로고침 없이 스크롤 (메인 로고는 맨 위로)
        header.querySelectorAll('a[href^="tennis-date-index.html"]').forEach(function (a) {
          if (here !== 'tennis-date-index.html') return;
          var hash = a.getAttribute('href').split('#')[1];
          a.setAttribute('href', '#' + (hash || ''));
        });

        startClock();
      })
      .catch(function (e) { console.error('헤더를 불러오지 못했습니다. 로컬 서버(http://)로 열어주세요.', e); });

    // 한국시간 시계 (1줄: HH:MM, 2줄: YYYY-MM-DD KST, 24h)
    function startClock() {
      var el = document.getElementById('clock');
      function tick() {
        var p = {};
        new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        el.innerHTML = '<b>' + p.hour + ':' + p.minute + '</b>' + p.year + '-' + p.month + '-' + p.day + ' KST';
      }
      tick(); setInterval(tick, 1000);
    }
  })();

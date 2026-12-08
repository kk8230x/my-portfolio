  // 공통 푸터: tennis-date-footer.html을 불러와 <div id="site-footer"> 자리에 끼워 넣음
  (function () {
    var slot = document.getElementById('site-footer');
    if (!slot) return;
    var here = location.pathname.split('/').pop();

    fetch('tennis-date-footer.html')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        slot.outerHTML = html;
        var footer = document.querySelector('footer.wrap');

        // 메인 페이지에서는 #앵커로 바꿔서 새로고침 없이 스크롤
        if (here !== 'tennis-date-index.html') return;
        footer.querySelectorAll('a[href^="tennis-date-index.html#"]').forEach(function (a) {
          a.setAttribute('href', '#' + a.getAttribute('href').split('#')[1]);
        });
      })
      .catch(function (e) { console.error('푸터를 불러오지 못했습니다. 로컬 서버(http://)로 열어주세요.', e); });
  })();

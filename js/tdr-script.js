  // 한국시간 시계 (YYYY-MM-DD HH:MM, 24h)
  (function () {
    var el = document.getElementById('clock');
    function tick() {
      var p = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      el.textContent = p.year + '-' + p.month + '-' + p.day + ' ' + p.hour + ':' + p.minute + ' KST';
    }
    tick(); setInterval(tick, 1000);
  })();

  // 회원가입 폼 검증 + Python(FastAPI) 서버 연동
  (function () {
    var $ = function (id) { return document.getElementById(id); };
    var form = $('regForm'), checkedId = '';
    var API = 'http://127.0.0.1:8000/api';
    function call(path, opt) {
      return fetch(API + path, opt).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(j.detail || '요청에 실패했습니다.');
          return j;
        });
      }).catch(function (e) {
        throw new Error(e.message === 'Failed to fetch' ? '서버에 연결할 수 없습니다.' : e.message);
      });
    }

    function set(field, ok, text) {
      var box = $(field).closest('.field'), m = $('m-' + field);
      box.classList.toggle('err', ok === false);
      m.textContent = text || '';
      m.className = 'msg' + (ok === false ? ' bad' : ok ? ' ok' : '');
      return ok !== false;
    }

    function vId() {
      var v = $('uid').value.trim();
      if (!/^[a-z0-9]{4,12}$/.test(v)) return set('uid', false, '영문 소문자·숫자 4~12자로 입력해주세요.');
      if (checkedId !== v) return set('uid', false, '아이디 중복체크를 해주세요.');
      return set('uid', true, '사용 가능한 아이디입니다.');
    }
    function vPw() {
      var v = $('pw').value;
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v)) return set('pw', false, '영문과 숫자를 포함해 8자 이상 입력해주세요.');
      return set('pw', true, '');
    }
    function vPw2() {
      var v = $('pw2').value;
      if (!v || v !== $('pw').value) return set('pw2', false, '비밀번호가 일치하지 않습니다.');
      return set('pw2', true, '비밀번호가 일치합니다.');
    }
    function vName() {
      var v = $('name').value.trim();
      if (!/^[가-힣a-zA-Z\s]{2,20}$/.test(v)) return set('name', false, '본명을 한글 또는 영문 2자 이상으로 입력해주세요.');
      return set('name', true, '');
    }

    $('uid').addEventListener('input', function () { checkedId = ''; $('m-uid').textContent = ''; $('m-uid').className = 'msg'; $('uid').closest('.field').classList.remove('err'); });
    $('chk').addEventListener('click', function () {
      var v = $('uid').value.trim();
      if (!/^[a-z0-9]{4,12}$/.test(v)) return set('uid', false, '영문 소문자·숫자 4~12자로 입력해주세요.');
      call('/check-id?user_id=' + encodeURIComponent(v)).then(function (j) {
        if (!j.available) { checkedId = ''; return set('uid', false, '이미 사용 중인 아이디입니다.'); }
        checkedId = v; set('uid', true, '사용 가능한 아이디입니다.');
      }).catch(function (e) { set('uid', false, e.message); });
    });
    $('pw').addEventListener('blur', function () { vPw(); if ($('pw2').value) vPw2(); });
    $('pw2').addEventListener('input', vPw2);
    $('name').addEventListener('blur', vName);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = [vId(), vPw(), vPw2(), vName()];
      if (r.indexOf(false) > -1) return;
      call('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: $('uid').value.trim(), password: $('pw').value, name: $('name').value.trim() })
      }).then(function () {
        alert($('name').value.trim() + '님, 가입이 완료되었습니다.');
        location.href = 'tennis-date-index.html';
      }).catch(function (e) { alert(e.message); });
    });
  })();

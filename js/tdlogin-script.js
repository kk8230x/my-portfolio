  // 로그인 (Python FastAPI 서버 연동)
  (function () {
    var $ = function (id) { return document.getElementById(id); };
    var API = 'http://127.0.0.1:8000/api';

    function set(field, ok, text) {
      $(field).closest('.field').classList.toggle('err', ok === false);
      var m = $('m-' + field);
      m.textContent = text || '';
      m.className = 'msg' + (ok === false ? ' bad' : '');
      return ok !== false;
    }

    $('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var uid = $('uid').value.trim(), pw = $('pw').value;
      var a = uid ? set('uid', true) : set('uid', false, '아이디를 입력해주세요.');
      var b = pw ? set('pw', true) : set('pw', false, '비밀번호를 입력해주세요.');
      if (!a || !b) return;

      fetch(API + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, password: pw })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(j.detail || '로그인에 실패했습니다.');
          return j;
        });
      }).then(function (j) {
        sessionStorage.setItem('tdUser', JSON.stringify({ user_id: j.user_id, name: j.name }));
        location.href = 'tennis-date-index.html';
      }).catch(function (err) {
        set('pw', false, err.message === 'Failed to fetch' ? '서버에 연결할 수 없습니다.' : err.message);
      });
    });
  })();

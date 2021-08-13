import Cookies from 'js-cookie';
class SessionService {
  getIdapToken() {
    return Cookies.get('idap-at');
  }

  getSession() {
    return Cookies.get('sessionId');
  }

  setSession(session) {
    Cookies.set('sessionId', session, { path: '/' });
    Cookies.set('JSESSIONID', session, { path: '/' });
  }

  removeSession() {
    Cookies.remove('sessionId');
    Cookies.remove('JSESSIONID');
  }
}

export default new SessionService();

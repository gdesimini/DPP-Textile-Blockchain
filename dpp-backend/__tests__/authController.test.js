jest.mock('../models/User');
jest.mock('bcryptjs');

const User = require('../models/User');
const { login, registerBrand, changePassword } = require('../controllers/authController');

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('authController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('login restituisce 400 se email o password mancano', async () => {
    const req = { body: { email: 'test@brand.it' } };
    const res = createMockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Inserire email e password.'
    });
  });

  test('login restituisce 401 se l’utente non esiste', async () => {
    User.findOne.mockResolvedValue(null);

    const req = { body: { email: 'no@brand.it', password: 'Password1!' } };
    const res = createMockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Credenziali non valide.'
    });
  });

  test('registerBrand restituisce 403 se il ruolo non è superadmin', async () => {
    const req = {
      user: { role: 'brand' },
      body: { brandName: 'EcoBrand', email: 'eco@brand.it', password: 'Password1!' }
    };
    const res = createMockRes();

    await registerBrand(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  test('changePassword restituisce 400 se la nuova password è uguale alla vecchia', async () => {
    const req = {
      user: { userId: 'u1' },
      body: { oldPassword: 'TempPassword1!', newPassword: 'TempPassword1!' }
    };
    const res = createMockRes();

    await changePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'La nuova password deve essere diversa da quella temporanea precedente.'
    });
  });

  test('changePassword restituisce 400 se la nuova password è debole', async () => {
    const req = {
      user: { userId: 'u1' },
      body: { oldPassword: 'TempPassword1!', newPassword: 'debole' }
    };
    const res = createMockRes();

    await changePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });
});
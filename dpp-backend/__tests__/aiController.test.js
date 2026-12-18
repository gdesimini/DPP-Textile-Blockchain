const mockGenerateContent = jest.fn();

jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent
    }
  }))
}));

const { analyzeMaterial } = require('../controllers/aiController');

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('aiController.analyzeMaterial', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, GEMINI_API_KEY: 'fake-api-key' };
    jest.clearAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('restituisce 400 se non vengono caricate immagini', async () => {
    const req = { files: [] };
    const res = createMockRes();

    await analyzeMaterial(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Nessuna immagine caricata.'
    });
  });

  test('restituisce 500 se la chiave API Gemini manca', async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_CLOUD_API_KEY;

    const req = {
      files: [{ mimetype: 'image/jpeg', buffer: Buffer.from('img-data') }]
    };
    const res = createMockRes();

    await analyzeMaterial(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  test('restituisce 200 e pulisce le parole vietate tra parentesi come (stimato)', async () => {
    mockGenerateContent.mockResolvedValue({
      text: '80% Cotone, 20% Poliestere (stimato) (probabile)'
    });

    const req = {
      files: [{ mimetype: 'image/png', buffer: Buffer.from('fake-image') }]
    };
    const res = createMockRes();

    await analyzeMaterial(req, res);

    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      composition: '80% Cotone, 20% Poliestere'
    });
  });

  test('restituisce 500 se la chiamata a Gemini lancia un errore', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockGenerateContent.mockRejectedValue(new Error('Quota exceeded'));

    const req = {
      files: [{ mimetype: 'image/jpeg', buffer: Buffer.from('fake-image') }]
    };
    const res = createMockRes();

    await analyzeMaterial(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: "Errore durante l'analisi dell'immagine."
    });
  });
});
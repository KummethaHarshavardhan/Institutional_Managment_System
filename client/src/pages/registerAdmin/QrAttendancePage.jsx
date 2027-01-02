import { useCallback, useEffect, useRef, useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, CheckCircle2, XCircle, Keyboard } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import useToast from '../../hooks/useToast';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import StatusBadge from '../../components/common/StatusBadge';
import TextArea from '../../components/forms/TextArea';
import PendingNotice from '../../components/common/PendingNotice';
import { getErrorMessage } from '../../utils/errorHandler';
import { formatDateTime } from '../../utils/formatters';

const COOLDOWN_MS = 2500;

export default function QrAttendancePage() {
  const [cameraOn, setCameraOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [submittingManual, setSubmittingManual] = useState(false);
  const [results, setResults] = useState([]);
  const scannerRef = useRef(null);
  const inFlightRef = useRef(false);
  const cooldownRef = useRef(false);
  const { notify } = useToast();

  const record = (entry) => setResults((prev) => [{ id: `${Date.now()}-${Math.random()}`, at: new Date(), ...entry }, ...prev].slice(0, 15));

  // Sends a QR token to attendanceService (demo data for now). Returns true when attendance was recorded.
  // Camera reads get a short cooldown so one code is not recorded repeatedly.
  // Manual entry is only guarded against double submission.
  const submitToken = useCallback(async (token, { fromCamera = false } = {}) => {
    if (inFlightRef.current || (fromCamera && cooldownRef.current)) return false;
    inFlightRef.current = true;
    if (fromCamera) {
      cooldownRef.current = true;
      setTimeout(() => { cooldownRef.current = false; }, COOLDOWN_MS);
    }
    try {
      const { attendance } = await attendanceService.scanQr(token);
      record({ ok: true, message: `Attendance marked (${attendance.status})`, detail: `Date ${attendance.attendanceDate}` });
      notify('Attendance marked');
      return true;
    } catch (err) {
      // A 401 here means "QR expired or invalid". It does not sign the admin out.
      const message = getErrorMessage(err);
      record({ ok: false, message });
      notify(message, 'error');
      return false;
    } finally {
      inFlightRef.current = false;
    }
  }, [notify]);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (scanner) {
      try {
        if (scanner.isScanning) await scanner.stop();
        scanner.clear();
      } catch {
        // Camera already released.
      }
    }
    setCameraOn(false);
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setStarting(true);
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decodedText) => submitToken(decodedText, { fromCamera: true }),
        () => {}
      );
      setCameraOn(true);
    } catch (err) {
      scannerRef.current = null;
      const message = err?.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in the browser, or paste the token below.'
        : 'Could not start the camera. Use HTTPS or localhost, or paste the token below.';
      setCameraError(message);
      notify(message, 'error');
    } finally {
      setStarting(false);
    }
  };

  // Release the camera when the page is left.
  useEffect(() => () => {
    const scanner = scannerRef.current;
    if (scanner?.isScanning) scanner.stop().catch(() => {});
  }, []);

  const submitManual = async (event) => {
    event.preventDefault();
    const token = manualToken.trim();
    if (!token) {
      notify('Paste the QR token first', 'error');
      return;
    }
    setSubmittingManual(true);
    const recorded = await submitToken(token);
    setSubmittingManual(false);
    if (recorded) setManualToken('');
  };

  return (
    <>
      <PageHeader title="QR attendance scanner" subtitle="Scan a student's rotating QR code to mark attendance for the current session." />

      <div className="grid-2">
        <Card title="Camera scanner"
          actions={cameraOn
            ? <Button variant="danger" size="sm" icon={CameraOff} onClick={stopCamera}>Stop camera</Button>
            : <Button size="sm" icon={Camera} loading={starting} onClick={startCamera}>Start camera</Button>}>
          {cameraError && <Alert tone="error" className="mb">{cameraError}</Alert>}
          <div className="scanner-frame">
            <div id="qr-reader" className="qr-reader" />
            {!cameraOn && <p className="muted scanner-idle">Camera is off. Start it to scan student QR codes.</p>}
          </div>
          <p className="muted small">QR codes expire after 30 seconds. Ask the student to show a fresh code if it is rejected.</p>
        </Card>

        <Card title="Manual token entry" >
          <form onSubmit={submitManual} className="stack" noValidate>
            <TextArea label="QR token" id="qr-token" hint="Paste the token shown on the student's QR code (for scanners without a camera). Demo tokens: DEMO-QR-1, DEMO-QR-2, DEMO-QR-3" rows={4} value={manualToken} onChange={(e) => setManualToken(e.target.value)} />
            <FormActions>
              <Button type="submit" icon={Keyboard} loading={submittingManual}>Mark attendance</Button>
            </FormActions>
          </form>
        </Card>
      </div>

      <Card title="Recent scans" className="mt">
        {results.length === 0 ? (
          <p className="muted">Scan results from this session will appear here.</p>
        ) : (
          <ul className="scan-log">
            {results.map((entry) => (
              <li key={entry.id} className={entry.ok ? 'ok' : 'fail'}>
                {entry.ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                <div>
                  <strong>{entry.message}</strong>
                  {entry.detail && <small className="block muted">{entry.detail}</small>}
                </div>
                <StatusBadge tone={entry.ok ? 'success' : 'danger'}>{entry.ok ? 'Recorded' : 'Rejected'}</StatusBadge>
                <small className="muted time">{formatDateTime(entry.at)}</small>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt">
        <PendingNotice
          title="Manual attendance pending"
          endpoints={[{ method: 'POST', path: '/api/attendance/manual', status: 'Handler missing', note: 'Route is declared in attendanceRoutes but attendanceController has no markAttendance' }]}
          features={['Mark a student present or late without a QR code, with a reason']}
        />
      </div>
    </>
  );
}

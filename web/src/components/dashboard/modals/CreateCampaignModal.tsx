import { useState } from 'react';
import Button from '../../common/Button';
import Modal from './Modal';
import TextField from '../forms/TextField';
import SelectField from '../forms/SelectField';
import formStyles from '../forms/FormFields.module.css';
import { catalogServices } from '../../../data/mockData';

interface CreateCampaignModalProps {
  onClose: () => void;
  onCreate?: (data: {
    nombre: string;
    servicioId: string;
    tipoPromocion: string;
    valorPromocion: string;
    cantidadCupones: string;
    usuariosObjetivo: string;
    fechaInicio: string;
    fechaFin: string;
  }) => void;
}

const TIPO_PROMOCION_OPTIONS = [
  { value: 'descuento', label: 'Descuento %' },
  { value: 'gratis', label: 'Gratis' },
  { value: 'monto-fijo', label: 'Monto fijo' }
];

const USUARIOS_OBJETIVO_OPTIONS = [
  { value: 'todos', label: 'Todos los usuarios' },
  { value: 'vibrancia-baja', label: 'Vibrancia baja (< 50)' },
  { value: 'vibrancia-media', label: 'Vibrancia media (50–75)' },
  { value: 'vibrancia-alta', label: 'Vibrancia alta (> 75)' }
];

export default function CreateCampaignModal({ onClose, onCreate }: CreateCampaignModalProps) {
  const [nombre, setNombre] = useState('');
  const [servicioId, setServicioId] = useState('');
  const [tipoPromocion, setTipoPromocion] = useState('');
  const [valorPromocion, setValorPromocion] = useState('');
  const [cantidadCupones, setCantidadCupones] = useState('');
  const [usuariosObjetivo, setUsuariosObjetivo] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  const servicioOptions = catalogServices.map((s) => ({ value: String(s.id), label: s.nombre }));

  function handleSubmit() {
    onCreate?.({
      nombre,
      servicioId,
      tipoPromocion,
      valorPromocion,
      cantidadCupones,
      usuariosObjetivo,
      fechaInicio,
      fechaFin
    });
    onClose();
  }

  return (
    <Modal title="Crear campaña" onClose={onClose}>
      <TextField
        id="nombre-campana"
        label="Nombre de la campaña"
        value={nombre}
        onChange={setNombre}
        placeholder="Ej: Primera clase gratis — Abril"
      />

      <div className={formStyles.row}>
        <SelectField
          id="servicio-vinculado"
          label="Servicio vinculado"
          value={servicioId}
          onChange={setServicioId}
          options={servicioOptions}
        />
        <SelectField
          id="tipo-promocion"
          label="Tipo de promoción"
          value={tipoPromocion}
          onChange={setTipoPromocion}
          options={TIPO_PROMOCION_OPTIONS}
        />
      </div>

      <div className={formStyles.row}>
        <TextField
          id="valor-promocion"
          label="Valor de la promoción"
          value={valorPromocion}
          onChange={setValorPromocion}
          placeholder="Ej: 20% o 'Gratis'"
        />
        <TextField
          id="cantidad-cupones"
          label="Cantidad de cupones"
          value={cantidadCupones}
          onChange={setCantidadCupones}
          placeholder="50"
        />
      </div>

      <SelectField
        id="usuarios-objetivo"
        label="Usuarios objetivo"
        value={usuariosObjetivo}
        onChange={setUsuariosObjetivo}
        options={USUARIOS_OBJETIVO_OPTIONS}
        helperText="El algoritmo priorizará esta campaña a usuarios en ese rango de Vibrancia (índice de bienestar)"
      />

      <div className={formStyles.row}>
        <TextField id="fecha-inicio" label="Fecha inicio" type="date" value={fechaInicio} onChange={setFechaInicio} />
        <TextField id="fecha-fin" label="Fecha fin" type="date" value={fechaFin} onChange={setFechaFin} />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
        <Button color="purple" variant="outline" size="sm" onClick={onClose}>
          Cancelar
        </Button>
        <Button color="amber" variant="solid" size="sm" onClick={handleSubmit}>
          Lanzar campaña
        </Button>
      </div>
    </Modal>
  );
}

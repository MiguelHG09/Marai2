import { useState } from 'react';
import Button from '../../common/Button';
import Modal from './Modal';
import TextField from '../forms/TextField';
import TextAreaField from '../forms/TextAreaField';
import SelectField from '../forms/SelectField';
import ToggleField from '../forms/ToggleField';
import formStyles from '../forms/FormFields.module.css';

export interface ServiceFormValues {
  nombre: string;
  descripcion: string;
  categoria: string;
  duracion: string;
  precio: string;
  url: string;
  publicarInmediatamente: boolean;
}

interface AddServiceModalProps {
  onClose: () => void;
  onSave?: (data: ServiceFormValues) => void;
  initialValues?: ServiceFormValues;
  saving?: boolean;
}

const CATEGORIA_OPTIONS = [
  { value: 'Ejercicio', label: 'Ejercicio' },
  { value: 'Mindfulness', label: 'Mindfulness' },
  { value: 'Nutrición', label: 'Nutrición' }
];

const DURACION_OPTIONS = [
  { value: '15', label: '15 min' },
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: '60', label: '60 min' },
  { value: '90', label: '90 min' }
];

export default function AddServiceModal({ onClose, onSave, initialValues, saving }: AddServiceModalProps) {
  const [nombre, setNombre] = useState(initialValues?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(initialValues?.descripcion ?? '');
  const [categoria, setCategoria] = useState(initialValues?.categoria ?? '');
  const [duracion, setDuracion] = useState(initialValues?.duracion ?? '30');
  const [precio, setPrecio] = useState(initialValues?.precio ?? '');
  const [url, setUrl] = useState(initialValues?.url ?? '');
  const [publicarInmediatamente, setPublicarInmediatamente] = useState(initialValues?.publicarInmediatamente ?? true);

  const isEditing = Boolean(initialValues);

  function handleSubmit() {
    onSave?.({ nombre, descripcion, categoria, duracion, precio, url, publicarInmediatamente });
  }

  return (
    <Modal title={isEditing ? 'Editar servicio' : 'Agregar servicio'} onClose={onClose}>
      <TextField
        id="nombre-servicio"
        label="Nombre del servicio"
        value={nombre}
        onChange={setNombre}
        placeholder="Ej: Yoga Grupal — Mañanas"
      />

      <TextAreaField
        id="descripcion-servicio"
        label="Descripción breve"
        value={descripcion}
        onChange={setDescripcion}
        placeholder="Describe el servicio en 2-3 líneas..."
      />

      <SelectField
        id="categoria-clinica"
        label="Categoría Clínica"
        value={categoria}
        onChange={setCategoria}
        options={CATEGORIA_OPTIONS}
        required
        helperText="Obligatorio — determina a qué usuarios te recomendamos"
      />

      <div className={formStyles.row}>
        <SelectField
          id="duracion-estimada"
          label="Duración estimada"
          value={duracion}
          onChange={setDuracion}
          options={DURACION_OPTIONS}
        />
        <TextField
          id="precio-promocion"
          label="Precio o promoción"
          value={precio}
          onChange={setPrecio}
          placeholder="L0.00 o '20% descuento'"
        />
      </div>

      <TextField
        id="url-direccion"
        label="URL o dirección física"
        value={url}
        onChange={setUrl}
        placeholder="www.tuservicio.com o Av. Principal #123"
      />

      <ToggleField
        title="Publicar inmediatamente"
        description="El servicio será visible para usuarios de Marai"
        checked={publicarInmediatamente}
        onChange={setPublicarInmediatamente}
      />

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
        <Button color="purple" variant="outline" size="sm" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button color="purple" variant="solid" size="sm" onClick={handleSubmit} disabled={saving}>
          {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar servicio'}
        </Button>
      </div>
    </Modal>
  );
}

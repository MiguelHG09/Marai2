import { useState } from 'react';
import { Colors } from '../../../constants/colors';
import Button from '../../common/Button';
import Modal from './Modal';
import TextField from '../forms/TextField';
import TextAreaField from '../forms/TextAreaField';
import SelectField from '../forms/SelectField';
import ToggleField from '../forms/ToggleField';
import formStyles from '../forms/FormFields.module.css';

interface AddServiceModalProps {
  onClose: () => void;
  onSave?: (data: {
    nombre: string;
    descripcion: string;
    categoria: string;
    duracion: string;
    precio: string;
    url: string;
    publicarInmediatamente: boolean;
  }) => void;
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

export default function AddServiceModal({ onClose, onSave }: AddServiceModalProps) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [duracion, setDuracion] = useState('30');
  const [precio, setPrecio] = useState('');
  const [url, setUrl] = useState('');
  const [publicarInmediatamente, setPublicarInmediatamente] = useState(true);

  function handleSubmit() {
    onSave?.({ nombre, descripcion, categoria, duracion, precio, url, publicarInmediatamente });
    onClose();
  }

  return (
    <Modal title="Agregar servicio" onClose={onClose}>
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
        <Button color="purple" variant="outline" size="sm" onClick={onClose}>
          Cancelar
        </Button>
        <Button color="purple" variant="solid" size="sm" onClick={handleSubmit}>
          Guardar servicio
        </Button>
      </div>
    </Modal>
  );
}

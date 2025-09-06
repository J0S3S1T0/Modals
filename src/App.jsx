import { useEffect, useState, useCallback } from 'react' // Importamos hooks de React
import axios from 'axios' // Cliente HTTP para hacer peticiones a la API
import { ToastContainer, toast } from 'react-toastify' // Para mostrar notificaciones tipo toast
import 'react-toastify/dist/ReactToastify.css' // Estilos para React Toastify
import { CircularProgress } from '@mui/material' // Spinner de carga de Material UI
import ReactModal from 'react-modal' // Componente para modales accesibles
import { motion } from 'framer-motion' // Librería para animaciones declarativas
import SearchInput from './components/SearchInput' // Componente input de búsqueda
import UserCard from './components/UserCard' // Componente que muestra la info de un usuario

const API_URL = import.meta.env.VITE_API_URL // URL base de la API, definida en variables de entorno

const elementosPorPagina = 9; // Cantidad de usuarios que mostramos por página

export default function App() {
  // Estado para controlar la página actual en la paginación
  const [paginaActual, setPaginaActual] = useState(1);

  // Estado para almacenar todos los usuarios que trae la API
  const [usuarios, setUsuarios] = useState([])

  // Estado para almacenar los usuarios filtrados según búsqueda
  const [filtrados, setFiltrados] = useState([])

  // Estado para indicar si la app está cargando datos
  const [loading, setLoading] = useState(true)

  // Estado para manejar errores al obtener usuarios
  const [error, setError] = useState(null)

  // Estado para indicar que está realizando una búsqueda (loading interno)
  const [buscando, setBuscando] = useState(false)

  // Estado para el usuario seleccionado que se muestra en el modal
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null)

  // Estado para controlar si el modal está abierto o cerrado
  const [modalAbierto, setModalAbierto] = useState(false)

  // Cálculamos del índice del último usuario a mostrar en la página actual
  const indiceUltimoElemento = paginaActual * elementosPorPagina;

  // Cálculamos del índice del primer usuario a mostrar en la página actual
  const indicePrimerElemento = indiceUltimoElemento - elementosPorPagina;

  // Obtenemos solo los usuarios que corresponden a la página actual
  const usuariosPaginaActual = filtrados.slice(indicePrimerElemento, indiceUltimoElemento);

  // Número total de páginas según cantidad de usuarios filtrados
  const totalPaginas = Math.ceil(filtrados.length / elementosPorPagina);

  // Función para obtener usuarios de la API, usando useCallback para memorizarla
  const obtenerUsuarios = useCallback(async () => {
    setLoading(true) // Indicamos que está cargando
    setError(null)   // Reseteamos el error
    try {
      const { data } = await axios.get(`${API_URL}/usuarios`) // Petición GET
      setUsuarios(data) // Guardamos todos los usuarios
      setFiltrados(data) // Inicialmente los filtrados son todos
    } catch (err) {
      console.error(err)
      setError('Error al cargar usuarios') // Guardamos mensaje de error
      toast.error('Error al cargar usuarios') // Mostramos toast de error
    } finally {
      setLoading(false) // Finaliza carga
    }
  }, [])

  // useEffect para ejecutar obtenerUsuarios solo una vez al montar el componente
  useEffect(() => {
    obtenerUsuarios()
  }, [obtenerUsuarios])

  // Función para filtrar usuarios según texto de búsqueda
  const filtrarUsuarios = useCallback(
    (query) => {
      setBuscando(true) // Indicamos que estamos buscando

      setTimeout(() => { // Simulamos retardo de 1 segundo para "búsqueda"
        if (query.trim() === '') {
          setFiltrados(usuarios) // Si el query está vacío, mostramos todos
        } else {
          const q = query.trim().toLowerCase()
          // Filtramos usuarios donde alguno de los campos
          const resultados = usuarios.filter((u) =>
            [u.nombre, u.apellidos, u.perfil, u.intereses, u.correo].some(
              (campo) => String(campo).toLowerCase().includes(q)
            )
          )
          setFiltrados(resultados) // Actualizamos filtrados con los resultados
        }
        setBuscando(false) // Fin de búsqueda
        setPaginaActual(1) // Reiniciamos a la primera página tras filtrar
      }, 1000)
    },
    [usuarios]
  )

  // Abre el modal y selecciona el usuario para mostrar detalles
  const abrirModal = (usuario) => {
    setUsuarioSeleccionado(usuario)
    setModalAbierto(true)
  }

  // Cierra el modal y limpia el usuario seleccionado
  const cerrarModal = () => {
    setModalAbierto(false)
    setUsuarioSeleccionado(null)
  }

  // Función para ir a la página anterior (solo si no estamos en la 1)
  const handlePaginaAnterior = () => {
    if (paginaActual > 1) {
      setPaginaActual(paginaActual - 1)
    }
  }

  // Función para ir a la página siguiente (solo si no estamos en la última)
  const handlePaginaSiguiente = () => {
    if (paginaActual < totalPaginas) {
      setPaginaActual(paginaActual + 1)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold text-center mb-4">
        Buscador Dinámico de Usuarios
      </h1>

      <SearchInput onSearch={filtrarUsuarios} />

      {loading && <p className="mt-6 text-center">Cargando usuarios…</p>}

      {error && !loading && (
        <div className="mt-6 mx-auto max-w-md rounded bg-red-50 border border-red-200 p-3 text-red-700">
          {error} — verifica que el API esté arriba en{' '}
          <code>{API_URL}/usuarios</code>.
          <button className="ml-2 underline" onClick={obtenerUsuarios}>
            Reintentar
          </button>
        </div>
      )}

      {buscando && !loading && !error && (
        <div className="mt-6 text-center">
          <CircularProgress size={32} />
          <span className="ml-2 text-gray-600">Buscando…</span>
        </div>
      )}

      {!loading && !error && filtrados.length === 0 && !buscando && (
        <p className="mt-6 text-center text-gray-600">
          Sin resultados
        </p>
      )}

      {!buscando && usuariosPaginaActual.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
          {usuariosPaginaActual.map((usuario) => (
            <div
              onClick={() => abrirModal(usuario)}
              key={usuario.id}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && abrirModal(usuario)}
              className="cursor-pointer"
            >
              <UserCard usuario={usuario} />
            </div>
          ))}
        </div>
      )}

      <ReactModal
        isOpen={modalAbierto}
        onRequestClose={cerrarModal}
        contentLabel="Detalles del Usuario"
        className="max-w-lg mx-auto mt-20 bg-white p-6 rounded shadow-lg outline-none"
        overlayClassName="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center"
      >
        {usuarioSeleccionado && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <img
              className="w-32 h-32 rounded-full mx-auto mb-4"
              src={usuarioSeleccionado.foto}
              alt={usuarioSeleccionado.nombre}
            />
            <h2 className="text-2xl font-bold mb-4">
              {usuarioSeleccionado.nombre}
            </h2>
            <p className="mb-2">
              <strong>Apellidos:</strong> {usuarioSeleccionado.apellidos}
            </p>
            <p className="mb-2">
              <strong>Perfil:</strong> {usuarioSeleccionado.perfil}
            </p>
            <p className="mb-2">
              <strong>Intereses:</strong> {usuarioSeleccionado.intereses}
            </p>
            <p className="mb-2">
              <strong>Correo:</strong> {usuarioSeleccionado.correo}
            </p>
            <button
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              onClick={cerrarModal}
            >
              Cerrar
            </button>
          </motion.div>
        )}
      </ReactModal>

      <ToastContainer position="bottom-right" />

      

      <div className="flex justify-center mt-6 space-x-2">
        <button
          className={`px-4 py-2 bg-blue-500 text-white rounded-l hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed`}
          onClick={handlePaginaAnterior} // Función para ir a la página anterior
          disabled={paginaActual === 1} // Deshabilita si estamos en la primera página
          aria-label="Página anterior" // Texto accesible para lectores de pantalla
        >
          Anterior
        </button>
        <span className="px-4 py-2 bg-gray-100 text-gray-700 self-center">
          Página {paginaActual} de {totalPaginas || 1} {/* Muestra página actual y total */}
        </span>
        <button
          className={`px-4 py-2 bg-blue-500 text-white rounded-r hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed`}
          onClick={handlePaginaSiguiente} // Función para ir a la siguiente página
          disabled={paginaActual === totalPaginas || totalPaginas === 0} // Deshabilita si última página o sin usuarios
          aria-label="Página siguiente"
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}

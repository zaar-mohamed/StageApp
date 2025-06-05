import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Container, Table, Button, Modal, Form, Spinner, 
  Pagination, Alert, Card, Row, Col 
} from 'react-bootstrap';
import axios from 'axios';
import { motion } from 'framer-motion';

const DataTable = () => {
  const { collectionName } = useParams();
  const navigate = useNavigate();
  
  // États pour les données
  const [data, setData] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // États pour les modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // État pour le formulaire
  const [formData, setFormData] = useState({});
  const [currentItemId, setCurrentItemId] = useState(null);
  
  // URL de l'API de données
  const API_URL = process.env.REACT_APP_DATA_API_URL || 'http://localhost:3002';
  
  // Charger les données
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/api/data/${collectionName}`);
        
        if (response.data && response.data.success) {
          setData(response.data.data);
          setMetadata(response.data.metadata);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
        setError('Impossible de charger les données. Veuillez réessayer plus tard.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [API_URL, collectionName]);
  
  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);
  
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Gestionnaires de formulaire
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  
  const resetForm = () => {
    setFormData({});
    setCurrentItemId(null);
  };
  
  // Ouvrir modal d'ajout
  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };
  
  // Ouvrir modal d'édition
  const openEditModal = (item) => {
    setFormData({ ...item });
    setCurrentItemId(item._id);
    setShowEditModal(true);
  };
  
  // Ouvrir modal de suppression
  const openDeleteModal = (item) => {
    setCurrentItemId(item._id);
    setShowDeleteModal(true);
  };
  
  // Ajouter un élément
  const handleAdd = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/data/${collectionName}`, formData);
      
      if (response.data && response.data.success) {
        setData([...data, response.data.data]);
        setShowAddModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'élément:', error);
      setError('Erreur lors de l\'ajout de l\'élément');
    }
  };
  
  // Modifier un élément
  const handleEdit = async () => {
    try {
      const response = await axios.put(`${API_URL}/api/data/${collectionName}/${currentItemId}`, formData);
      
      if (response.data && response.data.success) {
        const updatedData = data.map(item => 
          item._id === currentItemId ? response.data.data : item
        );
        setData(updatedData);
        setShowEditModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Erreur lors de la modification de l\'élément:', error);
      setError('Erreur lors de la modification de l\'élément');
    }
  };
  
  // Supprimer un élément
  const handleDelete = async () => {
    try {
      const response = await axios.delete(`${API_URL}/api/data/${collectionName}/${currentItemId}`);
      
      if (response.data && response.data.success) {
        const filteredData = data.filter(item => item._id !== currentItemId);
        setData(filteredData);
        setShowDeleteModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'élément:', error);
      setError('Erreur lors de la suppression de l\'élément');
    }
  };
  
  // Retour au tableau de bord
  const handleBack = () => {
    navigate('/');
  };
  
  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Chargement...</span>
        </Spinner>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error}</Alert>
        <Button variant="primary" onClick={handleBack}>
          Retour au tableau de bord
        </Button>
      </Container>
    );
  }
  
  return (
    <Container className="mt-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Row className="mb-4">
          <Col>
            <Button variant="outline-secondary" onClick={handleBack}>
              <i className="bi bi-arrow-left"></i> Retour
            </Button>
          </Col>
        </Row>
        
        <Card className="mb-4">
          <Card.Body>
            <Card.Title>
              <h2 className="arabic-text text-end">{metadata?.originalName}</h2>
              <h3>Gestion des données</h3>
            </Card.Title>
            <div className="d-flex justify-content-end mb-3">
              <Button variant="primary" onClick={openAddModal}>
                <i className="bi bi-plus-circle"></i> Ajouter
              </Button>
            </div>
            
            <div className="table-responsive table-container">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    {metadata?.fields.map((field, index) => (
                      <th key={index} className="arabic-text text-end">{field}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((item, index) => (
                    <tr key={index}>
                      {metadata?.fields.map((field, fieldIndex) => (
                        <td key={fieldIndex} className="arabic-text text-end">{item[field]}</td>
                      ))}
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-2"
                          onClick={() => openEditModal(item)}
                        >
                          <i className="bi bi-pencil"></i>
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => openDeleteModal(item)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <Pagination>
                  <Pagination.First onClick={() => paginate(1)} disabled={currentPage === 1} />
                  <Pagination.Prev onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} />
                  
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    return (
                      <Pagination.Item 
                        key={pageNumber} 
                        active={pageNumber === currentPage}
                        onClick={() => paginate(pageNumber)}
                      >
                        {pageNumber}
                      </Pagination.Item>
                    );
                  })}
                  
                  <Pagination.Next onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} />
                  <Pagination.Last onClick={() => paginate(totalPages)} disabled={currentPage === totalPages} />
                </Pagination>
              </div>
            )}
          </Card.Body>
        </Card>
      </motion.div>
      
      {/* Modal d'ajout */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Ajouter un élément</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {metadata?.fields.map((field, index) => (
              <Form.Group key={index} className="mb-3">
                <Form.Label className="arabic-text text-end d-block">{field}</Form.Label>
                <Form.Control
                  type="text"
                  name={field}
                  value={formData[field] || ''}
                  onChange={handleInputChange}
                />
              </Form.Group>
            ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleAdd}>
            Ajouter
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Modal d'édition */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Modifier l'élément</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {metadata?.fields.map((field, index) => (
              <Form.Group key={index} className="mb-3">
                <Form.Label className="arabic-text text-end d-block">{field}</Form.Label>
                <Form.Control
                  type="text"
                  name={field}
                  value={formData[field] || ''}
                  onChange={handleInputChange}
                />
              </Form.Group>
            ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleEdit}>
            Enregistrer
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Modal de suppression */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmer la suppression</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Annuler
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Supprimer
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DataTable; 
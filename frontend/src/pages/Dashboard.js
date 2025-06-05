import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // URL de l'API de données
  const API_URL = process.env.REACT_APP_DATA_API_URL || 'http://localhost:3002';

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/data/models`);
        if (response.data && response.data.success) {
          setCollections(response.data.data);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des collections:', error);
        setError('Impossible de charger les données. Veuillez réessayer plus tard.');
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, [API_URL]);

  const handleCardClick = (collectionName) => {
    navigate(`/data/${collectionName}`);
  };

  // Animation variants pour Framer Motion
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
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
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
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
        <h1 className="mb-4">
          <span className="arabic-text">لوحة القيادة</span> | Tableau de bord
        </h1>
        <p className="lead">
          <span className="arabic-text">اختر قاعدة البيانات التي تريد إدارتها</span> | 
          Sélectionnez la base de données que vous souhaitez gérer
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mt-4"
      >
        <Row xs={1} md={2} lg={3} className="g-4">
          {collections.map((collection, index) => (
            <Col key={index}>
              <motion.div variants={itemVariants}>
                <Card 
                  className="h-100 dashboard-card" 
                  onClick={() => handleCardClick(collection.collectionName)}
                >
                  <Card.Body>
                    <Card.Title className="arabic-text text-end">
                      {collection.originalName}
                    </Card.Title>
                    <Card.Text>
                      <small className="text-muted">
                        {collection.fields.length} champs disponibles
                      </small>
                    </Card.Text>
                  </Card.Body>
                  <Card.Footer className="text-end">
                    <i className="bi bi-arrow-right"></i> Accéder aux données
                  </Card.Footer>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </motion.div>
    </Container>
  );
};

export default Dashboard; 
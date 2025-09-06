import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';

// --- CONFIGURACIÓN INICIAL ---
const CATEGORIES = ['Comida', 'Transporte', 'Ocio', 'Hogar', 'Educación', 'Otros'];
const PAYMENT_METHODS = ['Efectivo', 'Tarjeta', 'Transferencia'];

// Datos iniciales para demostración (con nuevas propiedades)
// MODIFICADO: Inicia como un arreglo vacío
const INITIAL_EXPENSES = [];

// --- FUNCIÓN AUXILIAR PARA FORMATEAR NÚMEROS ---
const formatNumber = (num) => {
  // Usa el locale del dispositivo para formatear el número con dos decimales y separadores de miles.
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function App() {
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [modalVisible, setModalVisible] = useState(false);
  
  // --- NUEVOS ESTADOS ---
  const [spendingLimit, setSpendingLimit] = useState(1000); // Límite de gasto mensual
  const [monthlyTotal, setMonthlyTotal] = useState(0); // Total gastado en el mes
  const [monthlyExpenses, setMonthlyExpenses] = useState([]); // Gastos filtrados del mes actual

  const [currentExpense, setCurrentExpense] = useState({
    description: '',
    amount: '',
    category: null,
    paymentMethod: null,
  });

  // --- LÓGICA DE CÁLCULO MENSUAL ---
  useEffect(() => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Filtrar gastos del mes y año actual
    const filteredExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    // Calcular el total
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    setMonthlyExpenses(filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)));
    setMonthlyTotal(total);
  }, [expenses]); // Se ejecuta cada vez que la lista de gastos cambia


  // --- LÓGICA PARA ABRIR MODAL (SIMPLIFICADA) ---
  const handleAddExpense = () => {
    setModalVisible(true);
  };
  
  // --- LÓGICA PARA GUARDAR EL GASTO (ACTUALIZADA) ---
  const handleSaveExpense = () => {
    if (!currentExpense.description || !currentExpense.amount || !currentExpense.category || !currentExpense.paymentMethod) {
      Alert.alert('Campos incompletos', 'Por favor, completa todos los campos para guardar.');
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      description: currentExpense.description,
      amount: parseFloat(currentExpense.amount.replace(',', '.')),
      date: new Date().toISOString(), // Usar fecha actual
      category: currentExpense.category,
      paymentMethod: currentExpense.paymentMethod,
    };

    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
    closeModal();
  };

  const closeModal = () => {
    setModalVisible(false);
    setCurrentExpense({ description: '', amount: '', category: null, paymentMethod: null });
  };

  // --- NUEVA LÓGICA PARA ELIMINAR GASTO (SIMPLIFICADA) ---
  // Se ha eliminado la Alerta de confirmación para depurar el problema.
  const handleDeleteExpense = (idToDelete) => {
    setExpenses(prevExpenses => prevExpenses.filter(expense => expense.id !== idToDelete));
  };

  // --- COMPONENTES DE RENDERIZADO (MODIFICADO) ---
  const renderExpenseItem = ({ item }) => (
    <View style={styles.expenseItem}>
      <View style={styles.expenseInfo}>
        <Text style={styles.expenseDescription}>{item.description}</Text>
        <Text style={styles.expenseDetails}>{item.category} • {new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.expenseAmount}>${formatNumber(item.amount)}</Text>
      <TouchableOpacity onPress={() => handleDeleteExpense(item.id)} style={styles.deleteButton}>
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const remainingBudget = spendingLimit - monthlyTotal;
  const progress = spendingLimit > 0 ? monthlyTotal / spendingLimit : 0;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Resumen Mensual</Text>
      
      {/* --- RESUMEN DE GASTOS --- */}
      <View style={styles.summaryContainer}>
        <View style={styles.limitEditor}>
            <Text style={styles.summaryText}>Límite de Gasto: $</Text>
            <TextInput 
                style={[styles.summaryText, styles.limitInput]}
                value={String(spendingLimit)}
                keyboardType="numeric"
                onChangeText={(text) => setSpendingLimit(Number(text) || 0)}
            />
        </View>
        <Text style={styles.summaryText}>Gastado: <Text style={{fontWeight: 'bold'}}>${formatNumber(monthlyTotal)}</Text></Text>
        <Text style={[styles.summaryText, {color: remainingBudget < 0 ? '#d9534f' : '#5cb85c'}]}>
            Restante: <Text style={{fontWeight: 'bold'}}>${formatNumber(remainingBudget)}</Text>
        </Text>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
        </View>
      </View>
      
      <Text style={styles.subtitle}>Gastos del Mes</Text>
      
      <FlatList
        data={monthlyExpenses}
        renderItem={renderExpenseItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyListText}>No hay gastos este mes.</Text>}
      />

      {/* --- MODAL PARA AÑADIR GASTO (ACTUALIZADO) --- */}
      <Modal visible={modalVisible} onRequestClose={closeModal} animationType="slide">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
            <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Registrar Nuevo Gasto</Text>
                
                <TextInput style={styles.input} placeholder="Descripción" value={currentExpense.description} onChangeText={(t) => setCurrentExpense({ ...currentExpense, description: t })} />
                <TextInput style={styles.input} placeholder="Monto" keyboardType="numeric" value={currentExpense.amount} onChangeText={(t) => setCurrentExpense({ ...currentExpense, amount: t })} />
                
                {/* Selector de Categoría */}
                <Text style={styles.selectorLabel}>Categoría</Text>
                <View style={styles.selectorContainer}>
                  {CATEGORIES.map(cat => (
                    <TouchableOpacity 
                      key={cat} 
                      style={[styles.selectorButton, currentExpense.category === cat && styles.selectorButtonSelected]}
                      onPress={() => setCurrentExpense({...currentExpense, category: cat})}
                    >
                      <Text style={[styles.selectorButtonText, currentExpense.category === cat && styles.selectorButtonTextSelected]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Selector de Método de Pago */}
                <Text style={styles.selectorLabel}>Método de Pago</Text>
                <View style={styles.selectorContainer}>
                  {PAYMENT_METHODS.map(method => (
                    <TouchableOpacity 
                      key={method} 
                      style={[styles.selectorButton, currentExpense.paymentMethod === method && styles.selectorButtonSelected]}
                      onPress={() => setCurrentExpense({...currentExpense, paymentMethod: method})}
                    >
                      <Text style={[styles.selectorButtonText, currentExpense.paymentMethod === method && styles.selectorButtonTextSelected]}>{method}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <View style={styles.modalButtons}>
                    <Button title="Cancelar" onPress={closeModal} color="#ff5c5c" />
                    <Button title="Guardar Gasto" onPress={handleSaveExpense} color="#28a745" />
                </View>
            </View>
        </ScrollView>
      </Modal>

      <TouchableOpacity style={styles.fab} onPress={handleAddExpense}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// --- ESTILOS (ACTUALIZADOS Y NUEVOS) ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#212529', paddingHorizontal: 20, paddingTop: 20 },
  subtitle: { fontSize: 22, fontWeight: '600', color: '#495057', paddingHorizontal: 20, marginTop: 10, marginBottom: 10 },
  summaryContainer: { padding: 20, backgroundColor: '#fff', margin: 20, borderRadius: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  summaryText: { fontSize: 16, color: '#495057', marginBottom: 5 },
  limitEditor: { flexDirection: 'row', alignItems: 'center' },
  limitInput: { borderBottomWidth: 1, borderColor: '#ced4da', padding: 0, minWidth: 50 },
  progressBarBackground: { height: 10, backgroundColor: '#e9ecef', borderRadius: 5, marginTop: 10, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#007bff', borderRadius: 5 },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  expenseItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#e9ecef' },
  expenseInfo: { flex: 1, marginRight: 10 },
  expenseDescription: { fontSize: 16, fontWeight: '600', color: '#343a40' },
  expenseDetails: { fontSize: 12, color: '#6c757d', marginTop: 4 },
  expenseAmount: { fontSize: 18, fontWeight: 'bold', color: '#007bff', marginRight: 10 },
  deleteButton: { padding: 5, },
  deleteButtonText: { color: '#ff5c5c', fontSize: 20, fontWeight: '600' },
  emptyListText: { textAlign: 'center', marginTop: 30, color: '#6c757d' },
  fab: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#007bff', justifyContent: 'center', alignItems: 'center', bottom: 30, right: 30, elevation: 8 },
  fabIcon: { fontSize: 30, color: 'white' },
  modalContainer: { flex: 1, padding: 30, backgroundColor: '#f8f9fa', justifyContent: 'center' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#343a40', textAlign: 'center' },
  input: { width: '100%', height: 50, borderColor: '#ced4da', borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 15, backgroundColor: '#fff', fontSize: 16 },
  selectorLabel: { fontSize: 16, fontWeight: '600', color: '#495057', marginBottom: 10, marginTop: 5 },
  selectorContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 },
  selectorButton: { paddingVertical: 10, paddingHorizontal: 15, backgroundColor: '#e9ecef', borderRadius: 20, marginRight: 10, marginBottom: 10 },
  selectorButtonSelected: { backgroundColor: '#007bff' },
  selectorButtonText: { color: '#495057', fontWeight: '500' },
  selectorButtonTextSelected: { color: '#fff', fontWeight: 'bold' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 20 },
});


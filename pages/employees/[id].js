import React, { useState } from 'react';
import { Button, Image, Modal, Form, Input, Skeleton, Space, Descriptions } from 'antd';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { useAppContext } from '../../context/AppContext';

const getEmployeeDepartment = (employeeId, categories) => {
	const categoryIndex = employeeId % categories.length;
	const departmentObject = categories[categoryIndex];
	return departmentObject?.name || 'Unknown Department';
};

function Details({ employee, department }) {
	const router = useRouter();
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [currentEmployee, setCurrentEmployee] = useState(employee);
	const { theme } = useAppContext();

	if (router.isFallback) {
		return (
			<div className={theme === 'dark' ? 'dark-mode' : 'light-mode'}>
				<Layout>
					<div style={{ padding: '40px' }}>
						<Skeleton active avatar paragraph={{ rows: 6 }} />
					</div>
				</Layout>
			</div>
		);
	}

	if (!currentEmployee || !currentEmployee.id) {
		return (
			<div className={theme === 'dark' ? 'dark-mode' : 'light-mode'}>
				<Layout>
					<div style={{ padding: '40px', textAlign: 'center' }}>
						<h1>Employee Not Found</h1>
						<Button onClick={() => router.push('/employees')}>Go Back to List</Button>
					</div>
				</Layout>
			</div>
		);
	}

	const handleEdit = (values) => {
		setCurrentEmployee(prev => ({
			...prev,
			...values,
			address: { ...prev.address, address: values.address }
		}));
		setIsModalVisible(false);
	};

	const handleDelete = () => {
		const confirmDelete = window.confirm(`Are you sure you want to delete ${currentEmployee.firstName}? (Local only)`);
		if (confirmDelete) {
			alert(`Employee ${currentEmployee.id} deleted locally!`);
			router.push('/employees');
		}
	};

	return (
		<div className={theme === 'dark' ? 'dark-mode' : 'light-mode'}>
			<Layout>
				<div style={{ padding: '40px', maxWidth: '800px', margin: 'auto' }}>
					<Space orientation="horizontal" style={{ marginBottom: 20 }}>
						<Button onClick={() => router.push('/employees')}>← Back</Button>
						<Button type="primary" onClick={() => setIsModalVisible(true)}>Edit Employee</Button>
						<Button type="danger" onClick={handleDelete}>Delete Employee</Button>
					</Space>

					<Descriptions
						title={`${currentEmployee.firstName} ${currentEmployee.lastName}`}
						bordered
						column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }}
						extra={
							<Image
								src={currentEmployee.image}
								alt={`${currentEmployee.firstName} profile`}
								width={100}
								height={100}
								style={{ borderRadius: '50%' }}
							/>
						}
					>
						<Descriptions.Item label="Department">{department}</Descriptions.Item>
						<Descriptions.Item label="Email">{currentEmployee.email}</Descriptions.Item>
						<Descriptions.Item label="Phone">{currentEmployee.phone}</Descriptions.Item>
						<Descriptions.Item label="Age">{currentEmployee.age}</Descriptions.Item>

						<Descriptions.Item label="Address" span={2}>
							{currentEmployee.address.address}, {currentEmployee.address.city}, {currentEmployee.address.state}
						</Descriptions.Item>

						<Descriptions.Item label="Company" span={2}>
							{currentEmployee.company.name} ({currentEmployee.company.title})
						</Descriptions.Item>
						<Descriptions.Item label="Business Motto" span={2}>
							&quot;{currentEmployee.company.bs} &quot;
						</Descriptions.Item>
					</Descriptions>

					<Modal
						title={`Edit ${currentEmployee.firstName}`}
						open={isModalVisible}
						onCancel={() => setIsModalVisible(false)}
						footer={null}
					>
						<Form
							initialValues={{
								firstName: currentEmployee.firstName,
								lastName: currentEmployee.lastName,
								email: currentEmployee.email,
								phone: currentEmployee.phone,
								address: currentEmployee.address.address,
							}}
							onFinish={handleEdit}
							layout="vertical"
						>
							<Form.Item name="firstName" label="First Name" rules={[{ required: true }]}>
								<Input />
							</Form.Item>
							<Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}>
								<Input />
							</Form.Item>
							<Form.Item name="email" label="Email">
								<Input />
							</Form.Item>
							<Form.Item name="phone" label="Phone">
								<Input />
							</Form.Item>
							<Form.Item name="address" label="Address">
								<Input />
							</Form.Item>
							<Form.Item>
								<Button type="primary" htmlType="submit">
									Save Changes
								</Button>
							</Form.Item>
						</Form>
					</Modal>
				</div>
			</Layout>
		</div>
	);
}

export default Details;

export const getStaticPaths = async () => {
	try {
		const res = await fetch('https://dummyjson.com/users?limit=100');
		if (!res.ok) {
			throw new Error('Failed to fetch users');
		}
		const employees = await res.json();

		const paths = employees.users.map((employee) => ({
			params: { id: employee.id.toString() },
		}));

		return { paths, fallback: false };
	} catch (error) {
		console.error('Error fetching users for static paths:', error);
		// Return empty paths to prevent build failure
		return { paths: [], fallback: false };
	}
};

export const getStaticProps = async (context) => {
	const { id } = context.params;

	try {
		const employeeRes = await fetch(`https://dummyjson.com/users/${id}`);
		if (!employeeRes.ok) {
			throw new Error('Failed to fetch employee');
		}
		const employee = await employeeRes.json();

		const categoriesRes = await fetch('https://dummyjson.com/products/categories');
		if (!categoriesRes.ok) {
			throw new Error('Failed to fetch categories');
		}
		const categories = await categoriesRes.json();

		const assignedDepartment = getEmployeeDepartment(parseInt(id), categories);

		return {
			props: {
				employee,
				department: assignedDepartment
			}
		};
	} catch (error) {
		console.error(`Error fetching data for employee ${id}:`, error);
		return {
			notFound: true
		};
	}
};

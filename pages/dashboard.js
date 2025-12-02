import React, { useEffect, useState } from 'react';
import { Card, List, Avatar } from 'antd';
import Layout from '../components/Layout';
import { useAppContext } from '../context/AppContext'; // Import context hook

function Dashboard({ totalEmployees, departments }) {
	const [randomEmployee, setRandomEmployee] = useState(null);
	const { theme } = useAppContext(); // Get theme from context

	useEffect(() => {
		const fetchRandomEmployee = async () => {
			try {
				const randomId = Math.floor(Math.random() * 100) + 1;
				const res = await fetch(`https://dummyjson.com/users/${randomId}`);
				const data = await res.json();
				setRandomEmployee(data);
			} catch (error) {
				console.error('Error fetching random employee:', error);
			}
		};
		fetchRandomEmployee();
	}, []);

	return (
		// Apply the theme class to the root element
		<div className={theme === 'dark' ? 'dark-mode' : 'light-mode'}> 
			<Layout>
				<h1>Dashboard</h1>
				<div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
					<Card title="Total Employees" style={{ width: 300 }}>
						<p>{totalEmployees}</p>
					</Card>
					<Card title="Employee of the Day" style={{ width: 300 }}>
						{randomEmployee ? (
							<>
								<Avatar src={randomEmployee.image} size={64} />
								<p>{randomEmployee.firstName} {randomEmployee.lastName}</p>
								<p>{randomEmployee.company?.name}</p>
							</>
						) : (
							<p>Loading...</p>
						)}
					</Card>
				</div>
				<List
					header={<div>Departments</div>}
					dataSource={departments}
					// FIX: Safely check if 'item' is an object with a 'name' property (which causes the runtime error)
					// If it has 'name', render item.name. Otherwise, render item (assuming it's a string).
					renderItem={(item) => (
						<List.Item key={item.slug || item.name || item}>
							{typeof item === 'object' && item !== null && item.name
								? item.name
								: item}
						</List.Item>
					)}
					style={{ marginTop: '24px' }}
				/>
			</Layout>
		</div>
	);
}

export async function getServerSideProps() {
	try {
		const employeesRes = await fetch('https://dummyjson.com/users');
		const employeesData = await employeesRes.json();
		const totalEmployees = employeesData.total;

		const categoriesRes = await fetch('https://dummyjson.com/products/categories');
		const departments = await categoriesRes.json();

		return {
			props: {
				totalEmployees,
				departments,
			},
		};
	} catch (error) {
		console.error('Error fetching data:', error);
		return {
			props: {
				totalEmployees: 0,
				departments: [],
			},
		};
	}
}

export default Dashboard;
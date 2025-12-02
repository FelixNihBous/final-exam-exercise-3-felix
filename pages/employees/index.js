import React, { useMemo, useEffect, useState } from 'react';
import { Button, Input, Select, Table, Tag } from 'antd';
import { useRouter } from 'next/router';
import { SearchOutlined } from '@ant-design/icons'
import { useAppContext } from '../../context/AppContext';
import Layout from '../../components/Layout';

const getEmployeeDepartment = (employeeId, categories) => {
    const categoryIndex = (employeeId - 1) % categories.length;
    const departmentObject = categories[categoryIndex];
    return departmentObject?.name || 'Unknown Department'; 
};

function EmployeesList({ employees, categories }) {
    const [searchText, setSearchText] = useState('');
    const [localEmployees] = useState(employees.users);
    const [deletedEmployees, setDeletedEmployees] = useState(() => {
        if (typeof window !== 'undefined' && window.localStorage) {
            return JSON.parse(localStorage.getItem('deletedEmployees') || '[]');
        }
        return [];
    });
    const { selectedDepartment, setSelectedDepartment } = useAppContext();
    const router = useRouter();

    const allEmployeesData = useMemo(() => {
        return localEmployees
            .filter(user => !deletedEmployees.includes(user.id))
            .map(user => ({
                ...user,
                key: user.id,
                fullName: `${user.firstName} ${user.lastName}`,
                department: getEmployeeDepartment(user.id, categories)
            }));
    }, [localEmployees, categories, deletedEmployees]);

    const handleDelete = (employeeId) => {
        const newDeleted = [...deletedEmployees, employeeId];
        localStorage.setItem('deletedEmployees', JSON.stringify(newDeleted));
        setDeletedEmployees(newDeleted);
    };

    const filteredDataSource = useMemo(() => {
        let filtered = allEmployeesData;

        if (searchText) {
            const lowerCaseSearch = searchText.toLowerCase();
            filtered = filtered.filter(employee =>
                employee.fullName.toLowerCase().includes(lowerCaseSearch) ||
                employee.email.toLowerCase().includes(lowerCaseSearch) ||
                employee.company.name.toLowerCase().includes(lowerCaseSearch)
            );
        }

        if (selectedDepartment) {
            filtered = filtered.filter(employee => employee.department === selectedDepartment);
        }

        return filtered;
    }, [allEmployeesData, searchText, selectedDepartment]);

    const departmentFilters = useMemo(() => {
        return categories.map(category => ({
            text: category.name,
            value: category.name,
        }));
    }, [categories]);

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: 'Name',
            dataIndex: 'fullName',
            key: 'fullName',
            sorter: (a, b) => a.fullName.localeCompare(b.fullName),
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email'
        },
        {
            title: 'Company',
            dataIndex: ['company', 'name'],
            key: 'company'
        },
        {
            title: 'Department',
            dataIndex: 'department',
            key: 'department',
            filters: departmentFilters,
            onFilter: (value, record) => record.department === value,
            render: (department) => {
                return (
                    <Tag color="blue" key={department}>
                        {department}
                    </Tag>
                );
            },
        },
        {
            title: 'View Details',
            key: 'viewDetails',
            render: (text, record) => (
                <Button
                    onClick={() => {
                        router.push(`/employees/${record.id}`);
                    }}
                    type="primary"
                >
                    View Details
                </Button>
            ),
        },
    ];

    return (
        <Layout>
            <h1>Employees List</h1>
            <Input
                placeholder="Search by Name, Email, or Company..."
                prefix={<SearchOutlined />}
                style={{ marginBottom: 16, width: 300 }}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
            />
            <Select
                placeholder="Filter by Department"
                style={{ marginBottom: 16, width: 200, marginLeft: 10 }}
                value={selectedDepartment}
                onChange={(value) => setSelectedDepartment(value)}
                allowClear
            >
                <Select.Option value="">All Departments</Select.Option>
                {categories.map(category => (
                    <Select.Option key={category.name} value={category.name}>
                        {category.name}
                    </Select.Option>
                ))}
            </Select>

            <Table
                columns={columns}
                dataSource={filteredDataSource}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                }}
                scroll={{ x: 'max-content' }}
                bordered
            />
        </Layout>
    );
}
export default EmployeesList;

export const getServerSideProps = async (context) => {
    try {
        const employeesResponse = await fetch('https://dummyjson.com/users');
        const employees = await employeesResponse.json();

        const categoriesResponse = await fetch('https://dummyjson.com/products/categories');
        const categoryObjects = await categoriesResponse.json();

        const categories = categoryObjects.map(category => ({ name: category.name }));

        return {
            props: {
                employees: employees,
                categories: categories,
            }
        };
    } catch (error) {
        console.error("Error fetching data:", error);
        return {
            props: {
                employees: { users: [] },
                categories: [],
            }
        };
    }
}
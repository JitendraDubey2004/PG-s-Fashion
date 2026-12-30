import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loader from '../Loader/Loader';
import { useAlert } from 'react-alert';

const Dashboard = () => {
    const { user, isAuthentication, loading } = useSelector((state) => state.user);
    const navigate = useNavigate();
    const alert = useAlert();

    const [stats, setStats] = useState({
        users: 0,
        orders: 0,
        products: 0,
        totalAmount: 0
    });
    const [fetching, setFetching] = useState(true);
    const [products, setProducts] = useState([]);
    const [stockValues, setStockValues] = useState({});
    const [importing, setImporting] = useState(false);
    const [savingStock, setSavingStock] = useState({});

    const fetchStats = useCallback(async () => {
        try {
            const usersRes = await axios.get('/api/v1/admin/users');
            const ordersRes = await axios.get('/api/v1/admin/orders');
            const productsRes = await axios.get('/api/v1/admin/products');

            setStats({
                users: usersRes.data.users.length,
                orders: ordersRes.data.orders.length,
                products: productsRes.data.products.length,
                totalAmount: ordersRes.data.totalAmount
            });
            setProducts(productsRes.data.products);
        } catch (error) {
            alert.error("Failed to fetch admin statistics");
        } finally {
            setFetching(false);
        }
    }, [alert]);

    useEffect(() => {
        if (loading === false) {
            if (isAuthentication === false) {
                navigate('/Login');
            } else if (user.role !== 'admin') {
                alert.error("You do not have permission to access the admin dashboard.");
                navigate('/');
            } else {
                fetchStats();
            }
        }
    }, [isAuthentication, user, loading, navigate, alert, fetchStats]);

    const importImages = async () => {
        setImporting(true);
        try {
            const { data } = await axios.post('/api/v1/admin/products/import-imagekit');
            alert.success(`Imported ${data.imported} images; ${data.alreadyImported} were already present.`);
            await fetchStats();
        } catch (error) {
            alert.error(error.response?.data?.message || 'ImageKit import failed.');
        } finally {
            setImporting(false);
        }
    };

    const updateStock = async (product) => {
        const value = stockValues[product._id] ?? product.stock;
        if (value === '' || !Number.isSafeInteger(Number(value)) || Number(value) < 0) {
            alert.error('Stock must be a non-negative whole number.');
            return;
        }

        setSavingStock((current) => ({ ...current, [product._id]: true }));
        try {
            const { data } = await axios.put(`/api/v1/admin/product/${product._id}/stock`, {
                stock: Number(value),
            });
            setProducts((current) => current.map((item) => (
                item._id === product._id ? data.product : item
            )));
            alert.success('Product stock updated.');
        } catch (error) {
            alert.error(error.response?.data?.message || 'Product stock could not be updated.');
        } finally {
            setSavingStock((current) => ({ ...current, [product._id]: false }));
        }
    };

    if (loading || fetching) return <Loader />;

    return (
        <div className='min-h-[70vh] bg-gray-50 py-10 px-4'>
            <div className='max-w-6xl mx-auto'>
                <h1 className='text-3xl font1 font-bold text-gray-800 mb-8 border-b pb-4'>Admin Dashboard</h1>

                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
                    <div className='bg-white p-6 rounded-lg shadow-sm border-l-4 border-[#ff3f6c]'>
                        <h2 className='text-gray-500 font1 text-sm uppercase tracking-wider mb-2'>Total Sales</h2>
                        <p className='text-3xl font-bold text-gray-800'>&#8377; {Math.round(stats.totalAmount)}</p>
                    </div>

                    <div className='bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500'>
                        <h2 className='text-gray-500 font1 text-sm uppercase tracking-wider mb-2'>Products</h2>
                        <p className='text-3xl font-bold text-gray-800'>{stats.products}</p>
                    </div>

                    <div className='bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500'>
                        <h2 className='text-gray-500 font1 text-sm uppercase tracking-wider mb-2'>Orders</h2>
                        <p className='text-3xl font-bold text-gray-800'>{stats.orders}</p>
                    </div>

                    <div className='bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500'>
                        <h2 className='text-gray-500 font1 text-sm uppercase tracking-wider mb-2'>Users</h2>
                        <p className='text-3xl font-bold text-gray-800'>{stats.users}</p>
                    </div>
                </div>

                <div className='mt-10 bg-white p-6 rounded-lg shadow-sm'>
                    <h2 className='text-xl font1 font-bold mb-4'>Quick Actions</h2>
                    <div className='flex gap-4'>
                        <button
                            className='bg-[#ff3f6c] text-white px-4 py-2 rounded font1 text-sm font-bold disabled:opacity-50'
                            onClick={importImages}
                            disabled={importing}
                        >{importing ? 'Importing...' : 'Import Images from ImageKit'}</button>
                    </div>
                </div>

                <div className='mt-8 bg-white p-6 rounded-lg shadow-sm'>
                    <h2 className='text-xl font1 font-bold mb-4'>Inventory</h2>
                    {products.length === 0 ? (
                        <p className='text-sm text-gray-500'>No products have been added yet.</p>
                    ) : (
                        <div className='overflow-x-auto'>
                            <table className='w-full text-left text-sm'>
                                <thead>
                                    <tr className='border-b text-gray-500'>
                                        <th className='py-3 pr-4'>Product</th>
                                        <th className='py-3 pr-4'>Status</th>
                                        <th className='py-3 pr-4'>Stock</th>
                                        <th className='py-3'>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product._id} className='border-b last:border-0'>
                                            <td className='py-3 pr-4'>
                                                <div className='flex items-center gap-3'>
                                                    {product.images?.[0]?.url ? (
                                                        <img src={product.images[0].url} alt='' className='h-12 w-10 object-cover' />
                                                    ) : null}
                                                    <span>{product.title || 'Untitled product'}</span>
                                                </div>
                                            </td>
                                            <td className='py-3 pr-4'>{product.isDraft ? 'Draft' : 'Published'}</td>
                                            <td className='py-3 pr-4'>
                                                <input
                                                    type='number'
                                                    min='0'
                                                    step='1'
                                                    value={stockValues[product._id] ?? product.stock ?? ''}
                                                    onChange={(event) => setStockValues((current) => ({
                                                        ...current,
                                                        [product._id]: event.target.value,
                                                    }))}
                                                    className='w-24 rounded border px-2 py-1'
                                                    aria-label={`Stock for ${product.title || 'product'}`}
                                                />
                                            </td>
                                            <td className='py-3'>
                                                <button
                                                    className='rounded bg-gray-800 px-3 py-1 text-white disabled:opacity-50'
                                                    onClick={() => updateStock(product)}
                                                    disabled={savingStock[product._id]}
                                                >Save</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

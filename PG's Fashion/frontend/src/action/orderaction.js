import axios from 'axios'
import { getApiErrorMessage } from './apiError'
import {
    REQUEST_CREATE_WISHLIST,
    SUCCESS_CREATE_WISHLIST,
    FAIL_CREATE_WISHLIST,
    REQUEST_GET_WISHLIST,
    SUCCESS_GET_WISHLIST,
       FAIL_GET_WISHLIST,
    REQUEST_CREATE_BAG,
    SUCCESS_CREATE_BAG,
       FAIL_CREATE_BAG,
    REQUEST_GET_BAG,
    SUCCESS_GET_BAG,
       FAIL_GET_BAG,
       SUCCESS_UPDATE_QTY_BAG,
REQUEST_UPDATE_QTY_BAG,
   FAIL_UPDATE_QTY_BAG,
   SUCCESS_DELETE_BAG,
   REQUEST_DELETE_BAG,
   FAIL_DELETE_BAG,
   SUCCESS_DELETE_WISH,
   REQUEST_DELETE_WISH,
      FAIL_DELETE_WISH,
    REQUEST_CREATE_ORDER,
    SUCCESS_CREATE_ORDER,
    FAIL_CREATE_ORDER,
    REQUEST_MY_ORDERS,
    SUCCESS_MY_ORDERS,
    FAIL_MY_ORDERS,
    CLEAR_ERRORS
} from '../const/orderconst'

export const myOrders = (userId) => async (dispatch) => {
    try {
        dispatch({ type: REQUEST_MY_ORDERS });
        const { data } = await axios.get(`/api/v1/orders/me/${userId}`);
        dispatch({ type: SUCCESS_MY_ORDERS, payload: data.orders });
    } catch (error) {
        dispatch({
            type: FAIL_MY_ORDERS,
            payload: getApiErrorMessage(error),
        });
    }
};

export const createOrder = (order) => async (dispatch) => {
    try {
        dispatch({ type: REQUEST_CREATE_ORDER });

        const config = {
            headers: {
                "Content-Type": "application/json",
            },
        };
        const { data } = await axios.post("/api/v1/create_order", order, config);

        dispatch({ type: SUCCESS_CREATE_ORDER, payload: data });
        return true;
    } catch (error) {
        dispatch({
            type: FAIL_CREATE_ORDER,
            payload: getApiErrorMessage(error),
        });
        return false;
    }
};

export const createwishlist = (option) => async (dispatch) => {
    try {

        dispatch({ type: REQUEST_CREATE_WISHLIST })
        const config = { headers: { "Content-Type": "application/json" } }

        const { data } = await axios.post(`/api/v1/create_wishlist`, option, config)

        dispatch({ type: SUCCESS_CREATE_WISHLIST, payload: data.success,})
        return true;

    } catch (error) {

        dispatch({ type: FAIL_CREATE_WISHLIST, payload: getApiErrorMessage(error) })
        return false;

    }
}

export const getwishlist = (userid) => async (dispatch) => {

    try {
        dispatch({ type: REQUEST_GET_WISHLIST })
        const { data } = await axios.get(`/api/v1/get_wishlist/${userid}`)
        dispatch({ type: SUCCESS_GET_WISHLIST, payload: data.wishlist,})
    } catch (error) {
        dispatch({ type: FAIL_GET_WISHLIST, payload: getApiErrorMessage(error) })
    }
}

export const createbag = (option) => async (dispatch) => {
    try {

        dispatch({ type: REQUEST_CREATE_BAG })
        const config = { headers: { "Content-Type": "application/json" } }

        const { data } = await axios.post(`/api/v1/create_bag`, option, config)

        dispatch({ type: SUCCESS_CREATE_BAG, payload: data.success,})
        return true;

    } catch (error) {

        dispatch({ type: FAIL_CREATE_BAG, payload: getApiErrorMessage(error) })
        return false;

    }
}

export const getbag = (userid) => async (dispatch) => {

    try {
        dispatch({ type: REQUEST_GET_BAG })
        const { data } = await axios.get(`/api/v1/bag/${userid}`)
        dispatch({ type: SUCCESS_GET_BAG, payload: data.bag,})
    } catch (error) {
        dispatch({ type: FAIL_GET_BAG, payload: getApiErrorMessage(error) })
    }
}

export const getqtyupdate = (qtydata) => async (dispatch) => {

    try {
        dispatch({ type: REQUEST_UPDATE_QTY_BAG })
        const config = { headers: { "Content-Type": "application/json" } }
        const { data } = await axios.put(`/api/v1/update_bag`,qtydata, config )
        dispatch({ type: SUCCESS_UPDATE_QTY_BAG, payload: data.success,})
        return true;
    } catch (error) {
        dispatch({ type: FAIL_UPDATE_QTY_BAG, payload: getApiErrorMessage(error) })
        return false;
    }
}

export const deletebag = (fdata) => async (dispatch) => {

    try {
        dispatch({ type: REQUEST_DELETE_BAG })
        const config = { headers: { "Content-Type": "application/json" } }
        const { data } = await axios.put(`/api/v1/delete_bag`,fdata, config )
        dispatch({ type: SUCCESS_DELETE_BAG, payload: data.success,})
        return Boolean(data.success);
    } catch (error) {
        dispatch({ type: FAIL_DELETE_BAG, payload: getApiErrorMessage(error) })
        return false;
    }
}

export const deletewish = (fdata) => async (dispatch) => {

    try {
        dispatch({ type: REQUEST_DELETE_WISH })
        const config = { headers: { "Content-Type": "application/json" } }
        const { data } = await axios.put(`/api/v1/delete_wish`,fdata, config )
        dispatch({ type: SUCCESS_DELETE_WISH, payload: data.success,})
    } catch (error) {
        dispatch({ type: FAIL_DELETE_WISH, payload: getApiErrorMessage(error) })
    }
}

export const clearErrors = () => async (dispatch) => {
    dispatch({
        type: CLEAR_ERRORS
    })
}
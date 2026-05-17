import { useDispatch, useSelector } from "react-redux";
import { Controller, useForm } from "react-hook-form";

import { MenuItem } from "@mui/material";
import TextField from "@mui/material/TextField";
import { useEffect } from "react";
import { setData, setFilteredData, setPriceHightoLow, setPriceLowtoHigh } from "../redux/user/sortfilterSlice";

const Sort = () => {
  const {userAllVehicles,allVariants} = useSelector(state => state.userListVehicles)
  const dispatch = useDispatch();
  const { handleSubmit, control  } = useForm({
    defaultValues:{
      price:''
    }
  });

  const handleInputChange = (e) => {
    if (e === "undefined" || e === "") {
      dispatch(setData(userAllVehicles))
    }
    else if(e === "lowtohigh"){
        dispatch(setPriceLowtoHigh())
    }
    else if(e ===  "hightolow"){
        dispatch(setPriceHightoLow())
    }
  };

  useEffect(()=> {
    if(!allVariants){
      dispatch(setFilteredData(userAllVehicles))
    }
  },[])

  return (
    <div className=" drop-shadow-lg">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-center gap-1 md:gap-3 md:justify-start mx-auto md:mx-[80px] lg:mx-0">
  
            <Controller
              control={control}
              name="price"
              render={({ field }) => (
                <TextField
                  {...field}
                  id="price"
                  select
                  label="Sort by Price"
                  sx={{ m: 1, width: 150 ,borderRadius:"400px"}}
                  onChange={(event) => {
                    field.onChange(event); 
                    handleInputChange(event.target.value); 
                  }}
                >
                  <MenuItem value={""} className="bg-gray-100">None</MenuItem>
                  <MenuItem value={"lowtohigh"}>Low to High</MenuItem>
                  <MenuItem value={"hightolow"}>High to Low</MenuItem>
                </TextField>
              )}
            ></Controller>
    
        </div>
      </form>
    </div>
  );
};

export default Sort;

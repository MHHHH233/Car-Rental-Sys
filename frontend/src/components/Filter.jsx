import Slider from "@mui/material/Slider";
import { GoPlus } from "react-icons/go";
import { FiFilter } from "react-icons/fi";

import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { setFilteredData, setIsFilterActive } from "../redux/user/sortfilterSlice";
import { useState, useEffect } from "react";

// Custom Pill Checkbox Component
const PillCheckbox = ({ field, label }) => (
  <label
    className={`relative flex cursor-pointer items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ease-in-out ${
      field.value
        ? "border-black bg-black text-white shadow-md"
        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
    }`}
  >
    <input
      type="checkbox"
      className="sr-only"
      checked={!!field.value}
      onChange={(e) => field.onChange(e.target.checked)}
    />
    {label}
  </label>
);

const Filter = () => {
  const { userAllVehicles, allVariants } = useSelector(
    (state) => state.userListVehicles
  );

  // Compute min and max price from the database
  const minPriceDB = userAllVehicles && userAllVehicles.length > 0 
    ? Math.floor(Math.min(...userAllVehicles.map(v => v.price || 0))) 
    : 0;
  const maxPriceDB = userAllVehicles && userAllVehicles.length > 0 
    ? Math.ceil(Math.max(...userAllVehicles.map(v => v.price || 0))) 
    : 1000;

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      petrol: false,
      diesel: false,
      electric: false,
      hybrid: false,
      automatic: false,
      manual: false,
      airbag: false,
      bluetooth: false,
      climatisation: false,
      priceRange: [0, 1000]
    }
  });

  // Update default price range when vehicles load
  useEffect(() => {
    if (userAllVehicles && userAllVehicles.length > 0) {
      reset({
        petrol: false, diesel: false, electric: false, hybrid: false,
        automatic: false, manual: false,
        airbag: false, bluetooth: false, climatisation: false,
        priceRange: [minPriceDB, maxPriceDB]
      });
    }
  }, [userAllVehicles, reset, minPriceDB, maxPriceDB]);

  const [filterOpen, setFilterOpen]  = useState(false);
  const dispatch = useDispatch();

  const handleData = (data) => {
    const hasFuel = data.petrol || data.diesel || data.electric || data.hybrid;
    const hasTrans = data.automatic || data.manual;
    const hasFeat = data.airbag || data.bluetooth || data.climatisation;
    const hasPriceFilter = data.priceRange[0] > minPriceDB || data.priceRange[1] < maxPriceDB;

    const isActive = hasFuel || hasTrans || hasFeat || hasPriceFilter;

    if (!isActive) {
      if (allVariants && allVariants.length > 0) {
        const filteredAllVariants = userAllVehicles.filter(v => 
          allVariants.some(variant => variant._id === v._id)
        );
        dispatch(setFilteredData(filteredAllVariants));
      } else {
        dispatch(setFilteredData(userAllVehicles));
      }
      dispatch(setIsFilterActive(false));
      return;
    }

    let baseVehicles = allVariants && allVariants.length > 0 
      ? userAllVehicles.filter(v => allVariants.some(variant => variant._id === v._id))
      : userAllVehicles;

    const filteredVehicles = baseVehicles.filter(v => {
      // 1. Price
      const price = v.price || 0;
      if (price < data.priceRange[0] || price > data.priceRange[1]) return false;

      // 2. Fuel Type
      if (hasFuel) {
        const f = v.fuel_type?.toLowerCase();
        const fuelMatch = (data.petrol && f === 'petrol') || 
                          (data.diesel && f === 'diesel') || 
                          (data.electric && f === 'electric') || 
                          (data.hybrid && f === 'hybrid');
        if (!fuelMatch) return false;
      }

      // 3. Transmission
      if (hasTrans) {
        const t = v.transmition?.toLowerCase();
        const transMatch = (data.automatic && t === 'automatic') || 
                           (data.manual && t === 'manual');
        if (!transMatch) return false;
      }

      // 4. Features
      if (data.airbag && !v.airbag) return false;
      if (data.bluetooth && !v.bluetooth) return false;
      if (data.climatisation && !v.climatisation) return false;

      return true;
    });

    dispatch(setFilteredData(filteredVehicles));
    dispatch(setIsFilterActive(true));
  };

  const handleClick = () => {
    if (window.innerWidth <= 924) {
      setFilterOpen(false);
    }
  };

  const handleClear = () => {
    reset({
      petrol: false, diesel: false, electric: false, hybrid: false,
      automatic: false, manual: false,
      airbag: false, bluetooth: false, climatisation: false,
      priceRange: [minPriceDB, maxPriceDB]
    });
    // Re-submit the empty filter immediately
    setTimeout(() => handleSubmit(handleData)(), 50);
  };

  return (
    <div className="bg-white sticky top-5 z-10 font-sans">
      <div className="filterComponent flex flex-col w-full max-w-[320px] lg:max-w-[360px] bg-white border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl mx-auto overflow-hidden">
        
        {/* Header */}
        <div 
          className="flex items-center justify-between px-6 py-5 cursor-pointer lg:cursor-default bg-white border-b border-gray-50" 
          onClick={() => setFilterOpen(!filterOpen)}
        >
          <div className="flex items-center gap-2 text-gray-900">
            <FiFilter className="w-5 h-5" />
            <h2 className="text-lg font-bold tracking-tight">Filter Search</h2>
          </div>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 text-gray-500 hover:bg-gray-200 transition-colors lg:hidden"
          >
            <div className={`transition-transform duration-300 ${filterOpen ? 'rotate-45' : 'rotate-0'}`}>
              <GoPlus size={20} />
            </div>
          </button>
        </div>

        {/* Content */}
        <div className={`transition-all duration-500 ease-in-out ${filterOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0 lg:max-h-[2000px] lg:opacity-100'}`}>
          <div className="px-6 py-6 overflow-y-auto max-h-[75vh] custom-scrollbar">
            <form onSubmit={handleSubmit(handleData)} className="space-y-8">
              
              {/* Price Range */}
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Price Range</h3>
                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">MAD / Day</span>
                </div>
                <div className="px-2 pt-2">
                  <Controller
                    name="priceRange"
                    control={control}
                    render={({ field }) => (
                      <Slider
                        {...field}
                        value={field.value || [minPriceDB, maxPriceDB]}
                        onChange={(_, newValue) => field.onChange(newValue)}
                        valueLabelDisplay="auto"
                        min={minPriceDB}
                        max={maxPriceDB}
                        sx={{
                          color: '#000',
                          '& .MuiSlider-thumb': {
                            backgroundColor: '#fff',
                            border: '2px solid #000',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                            '&:hover, &.Mui-focusVisible': {
                              boxShadow: '0 0 0 8px rgba(0,0,0,0.1)',
                            },
                          },
                          '& .MuiSlider-track': { height: 4 },
                          '& .MuiSlider-rail': { height: 4, opacity: 0.2 },
                        }}
                      />
                    )}
                  />
                </div>
                <div className="flex justify-between items-center text-sm font-semibold text-gray-600">
                  <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 min-w-[70px] text-center">{minPriceDB}</div>
                  <div className="h-px w-4 bg-gray-300"></div>
                  <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 min-w-[70px] text-center">{maxPriceDB}</div>
                </div>
              </div>

              {/* Fuel Type */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Fuel Type</h3>
                <div className="flex flex-wrap gap-2">
                  <Controller name="petrol" control={control} render={({ field }) => <PillCheckbox field={field} label="Petrol" />} />
                  <Controller name="diesel" control={control} render={({ field }) => <PillCheckbox field={field} label="Diesel" />} />
                  <Controller name="electric" control={control} render={({ field }) => <PillCheckbox field={field} label="Electric" />} />
                  <Controller name="hybrid" control={control} render={({ field }) => <PillCheckbox field={field} label="Hybrid" />} />
                </div>
              </div>

              {/* Transmission */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Transmission</h3>
                <div className="flex flex-wrap gap-2">
                  <Controller name="automatic" control={control} render={({ field }) => <PillCheckbox field={field} label="Automatic" />} />
                  <Controller name="manual" control={control} render={({ field }) => <PillCheckbox field={field} label="Manual" />} />
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Features</h3>
                <div className="flex flex-wrap gap-2">
                  <Controller name="airbag" control={control} render={({ field }) => <PillCheckbox field={field} label="Airbag" />} />
                  <Controller name="bluetooth" control={control} render={({ field }) => <PillCheckbox field={field} label="Bluetooth" />} />
                  <Controller name="climatisation" control={control} render={({ field }) => <PillCheckbox field={field} label="A/C" />} />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 mt-4 border-t border-gray-100 flex flex-col gap-3">
                <button
                  type="submit"
                  className="w-full px-6 py-3.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                  onClick={handleClick}
                >
                  Show Results
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-full px-6 py-3 bg-white text-gray-500 rounded-xl font-semibold border border-gray-200 hover:bg-gray-50 hover:text-gray-800 transition-colors duration-200"
                >
                  Clear All Filters
                </button>
              </div>
              
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filter;



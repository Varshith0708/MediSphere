import { InputAdornment, TextField } from '@mui/material';
import { MdSearch } from 'react-icons/md';

export default function SearchField({ value, onChange, placeholder = 'Search' }) {
  return (
    <TextField
      fullWidth
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <MdSearch />
          </InputAdornment>
        ),
      }}
    />
  );
}